import { TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';
import { NEVER } from 'rxjs';
import { stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { SheinEntryService } from '../../../../core/shein';
import { WhatsappService } from '../../../../core/whatsapp';
import { DRAFT_KEY, MAX_QUANTITY } from './data/shein-draft';
import { SheinOrderStore } from './data/shein-order.store';
import { SheinOrdersComponent } from './shein-orders.component';

describe('SheinOrdersComponent', () => {
  const openSheinOrder = vi.fn();
  const A = 'https://shein.top/a';
  const B = 'https://shein.top/b';

  function create() {
    const fixture = TestBed.createComponent(SheinOrdersComponent);
    TestBed.tick();
    const store = fixture.debugElement.injector.get(SheinOrderStore);
    return { fixture, page: fixture.componentInstance, store };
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
    const { page, store } = create();
    store.addLinks([A]);
    store.update(store.items()[0].id, { size: 'M', quantity: 2 });
    page.send();
    expect(openSheinOrder.mock.calls[0][0].items).toMatchObject([
      { link: A, size: 'M', quantity: 2 },
    ]);
  });
  it('should recover the list after closing the page', () => {
    create().store.addLinks([A, B]);
    TestBed.tick();
    expect(create().store.items()).toHaveLength(2);
  });

  it.each([
    ['a repeated link', A, 1, ''],
    ['no link at all', 'vestido rojo', 1, 'vestido rojo'],
    ['nothing', '', 1, ''],
  ])('should keep the saved list when another page sends %s', (_, text, count, entry) => {
    create().store.addLinks([A]);
    TestBed.tick();
    vi.spyOn(TestBed.inject(SheinEntryService), 'received').mockReturnValue(text);
    const { store } = create();
    expect(store.items()).toHaveLength(count);
    expect(store.entry()).toBe(entry);
  });
  it('should not send an empty order', () => {
    const { page, store } = create();
    page.send();
    expect(openSheinOrder).not.toHaveBeenCalled();
    expect(store.entryError()).not.toBeNull();
  });
  it('should mark the items without a size instead of sending', () => {
    const { page, store } = create();
    store.addLinks([A, B]);
    store.update(store.items()[0].id, { size: 'S' });
    expect(store.missingSizes()).toEqual([]);
    page.send();
    expect(openSheinOrder).not.toHaveBeenCalled();
    expect(store.missingSizes()).toEqual([store.items()[1].id]);
  });
  it('should not lose a code typed but not added', () => {
    const { page, store } = create();
    store.entry.set('SW1');
    page.send();
    expect(openSheinOrder).not.toHaveBeenCalled();
    expect(store.items()).toMatchObject([{ link: 'SW1' }]);
  });
  it('should ask what to do with a repeated link', () => {
    const { store } = create();
    store.addLinks([A]);
    store.addLinks([A, B]);
    expect(store.items()).toHaveLength(2);
    store.addRepeatedUnits();
    expect(store.items()[0].quantity).toBe(2);
    store.addLinks([A]);
    store.addRepeatedAsNew();
    expect(store.items().filter((item) => item.link === A)).toHaveLength(2);
    expect(store.repeated()).toEqual([]);
  });
  it('should keep the quantity between 1 and the maximum', () => {
    const { store } = create();
    store.addLinks([A]);
    const { id } = store.items()[0];
    store.update(id, { quantity: 0 });
    expect(store.items()[0].quantity).toBe(1);
    store.update(id, { quantity: MAX_QUANTITY + 1 });
    expect(store.items()[0].quantity).toBe(MAX_QUANTITY);
  });
  it('should never add copied text that is not a link', async () => {
    stubClipboard(() => Promise.resolve('mi clave secreta'));
    const { page, store } = create();
    await page.pasteFromClipboard();
    expect(store.items()).toEqual([]);
    expect(store.entryError()).toContain('ningún link');
  });
  it.each([undefined, () => Promise.reject(new Error('denied'))])(
    'should explain how to paste when the clipboard is not available',
    async (readText) => {
      stubClipboard(readText);
      const { page, store } = create();
      await page.pasteFromClipboard();
      expect(store.entryError()).toContain('Mantén pulsado');
    },
  );
  it('should start empty when the saved draft is damaged', () => {
    localStorage.setItem(DRAFT_KEY, '{roto');
    expect(create().store.items()).toEqual([]);
  });
  it('should recover the whole list after clearing it by mistake', () => {
    const { store } = create();
    store.addLinks([A, B]);
    store.clearAllItems();
    expect(store.items()).toEqual([]);
    store.undoRemoval();
    expect(store.items().map((item) => item.link)).toEqual([A, B]);
  });
  it('should not undo over a newer item', () => {
    const { store } = create();
    store.addLinks([A]);
    store.clearAllItems();
    store.addLinks([B]);
    store.undoRemoval();
    expect(store.items().map((item) => item.link)).toEqual([B]);
  });
});
