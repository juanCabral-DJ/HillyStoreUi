import { TestBed } from '@angular/core/testing';
import { MessageService } from 'primeng/api';
import { NEVER } from 'rxjs';
import { stubBrowserApis } from '../../../../../testing/fixtures';
import { ApiClient } from '../../../../core/api';
import { FaqDto } from '../../../../shared/contracts';
import { LoadState } from '../../../../shared/utils';
import { FaqAccordionComponent } from './faq-accordion.component';

describe('FaqAccordionComponent', () => {
  const faq = (over: Partial<FaqDto>): FaqDto => ({
    id: 1,
    question: '¿Cómo pago?',
    answer: 'Abonas el {anticipo}.',
    sortOrder: 1,
    isActive: true,
    ...over,
  });

  function create(state: LoadState<FaqDto[]>): HTMLElement {
    const fixture = TestBed.createComponent(FaqAccordionComponent);
    fixture.componentRef.setInput('state', state);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  beforeEach(() => {
    stubBrowserApis();
    TestBed.configureTestingModule({
      providers: [MessageService, { provide: ApiClient, useValue: { getSettings: () => NEVER } }],
    });
  });

  it('should open the first answer with the deposit from settings', () => {
    const items = create({ status: 'ready', data: [faq({})] }).querySelectorAll('details');
    expect(items[0].open).toBe(true);
    expect(items[0].querySelector('p')!.textContent).toBe('Abonas el 50%.');
  });
  it('should follow the order set in the panel', () => {
    const data = [faq({ id: 1, question: 'B', sortOrder: 2 }), faq({ id: 2, question: 'A' })];
    const root = create({ status: 'ready', data });
    expect([...root.querySelectorAll('summary')].map((s) => s.textContent!.trim())).toEqual([
      'A',
      'B',
    ]);
  });

  it('should hide inactive questions', () => {
    const root = create({ status: 'ready', data: [faq({ isActive: false })] });
    expect(root.querySelector('details')).toBeNull();
  });
  it('should offer a retry on error', () => {
    const root = create({ status: 'error', error: null });
    expect(root.querySelector('hs-load-error button')).not.toBeNull();
  });
});
