import { TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';
import { NEVER } from 'rxjs';
import { stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { WhatsappService } from '../../../../core/whatsapp';
import { DRAFT_KEY, MAX_QUANTITY } from './shein-draft';
import { SheinOrdersComponent } from './shein-orders.component';

describe('SheinOrdersComponent', () => {
  const openSheinOrder = vi.fn();
  const A = 'https://shein.top/a';
  const B = 'https://shein.top/b';

  function create() {
    const fixture = TestBed.createComponent(SheinOrdersComponent);
    TestBed.tick();
    return { fixture, page: fixture.componentInstance };
  }

  function stubClipboard(readText?: () => Promise<string>) {
    Object.defineProperty(navigator, 'clipboard', {
      value: readText && { readText },
      configurable: true,
    });
  }

  beforeEach(() => {
    stubBrowserApis();
    localStorage.clear();
    openSheinOrder.mockReset();
    TestBed.configureTestingModule({
      providers: [
        MessageService,
        { provide: ApiClient, useValue: { getSettings: () => NEVER } },
        { provide: WhatsappService, useValue: { openSheinOrder } },
      ],
    });
  });
  afterEach(() => Reflect.deleteProperty(navigator, 'clipboard'));

  it('should send what was pasted with its size and quantity', () => {
    const { page } = create();
    page.addLinks([A]);
    page.update(page.items()[0].id, { size: 'M', quantity: 2 });
    page.onSubmitOrder();
    expect(openSheinOrder.mock.calls[0][0].items).toMatchObject([
      { link: A, size: 'M', quantity: 2 },
    ]);
  });
  it('should recover the list after closing the page', () => {
    create().page.addLinks([A, B]);
    TestBed.tick();
    expect(create().page.items()).toHaveLength(2);
  });

  it('should not send an empty order', () => {
    const { page } = create();
    page.onSubmitOrder();
    expect(openSheinOrder).not.toHaveBeenCalled();
    expect(page.entryError()).not.toBeNull();
  });
  it('should mark the items without a size instead of sending', () => {
    const { page } = create();
    page.addLinks([A, B]);
    page.update(page.items()[0].id, { size: 'S' });
    expect(page.missingSizes()).toEqual([]);
    page.onSubmitOrder();
    expect(openSheinOrder).not.toHaveBeenCalled();
    expect(page.missingSizes()).toEqual([page.items()[1].id]);
  });
  it('should not lose a code typed but not added', () => {
    const { page } = create();
    page.entry.set('SW1');
    page.onSubmitOrder();
    expect(openSheinOrder).not.toHaveBeenCalled();
    expect(page.items()).toMatchObject([{ link: 'SW1' }]);
  });
  it('should ask what to do with a repeated link', () => {
    const { page } = create();
    page.addLinks([A]);
    page.addLinks([A, B]);
    expect(page.items()).toHaveLength(2);
    page.addRepeatedUnits();
    expect(page.items()[0].quantity).toBe(2);
    page.addLinks([A]);
    page.addRepeatedAsNew();
    expect(page.items().filter((item) => item.link === A)).toHaveLength(2);
    expect(page.repeated()).toEqual([]);
  });
  it('should keep the quantity between 1 and the maximum', () => {
    const { page } = create();
    page.addLinks([A]);
    const { id } = page.items()[0];
    page.update(id, { quantity: 0 });
    expect(page.items()[0].quantity).toBe(1);
    page.update(id, { quantity: MAX_QUANTITY + 1 });
    expect(page.items()[0].quantity).toBe(MAX_QUANTITY);
  });
  it('should never add copied text that is not a link', async () => {
    stubClipboard(() => Promise.resolve('mi clave secreta'));
    const { page } = create();
    await page.pasteFromClipboard();
    expect(page.items()).toEqual([]);
    expect(page.entryError()).toContain('ningún link');
  });
  it.each([undefined, () => Promise.reject(new Error('denied'))])(
    'should explain how to paste when the clipboard is not available',
    async (readText) => {
      stubClipboard(readText);
      const { page } = create();
      await page.pasteFromClipboard();
      expect(page.entryError()).toContain('Mantén pulsado');
    },
  );
  it('should start empty when the saved draft is damaged', () => {
    localStorage.setItem(DRAFT_KEY, '{roto');
    expect(create().page.items()).toEqual([]);
  });
  it('should recover the whole list after clearing it by mistake', () => {
    const { page } = create();
    page.addLinks([A, B]);
    page.clearAllItems();
    expect(page.items()).toEqual([]);
    page.undoRemoval();
    expect(page.items().map((item) => item.link)).toEqual([A, B]);
  });
  it('should not undo over a newer item', () => {
    const { page } = create();
    page.addLinks([A]);
    page.clearAllItems();
    page.addLinks([B]);
    page.undoRemoval();
    expect(page.items().map((item) => item.link)).toEqual([B]);
  });
});
