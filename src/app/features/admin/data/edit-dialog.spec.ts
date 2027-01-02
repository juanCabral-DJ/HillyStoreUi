import { Subject, of, throwError } from 'rxjs';
import { EditDialog } from './edit-dialog';

describe('EditDialog', () => {
  const create = () => new EditDialog<{ id: number }, { name: string }>({ name: '' });
  const handlers = () => ({ saved: vi.fn(), failed: vi.fn(() => 'No se guardó') });

  it('should close and report when it saves', () => {
    const dialog = create();
    const on = handlers();
    dialog.open({ id: 1 }, { name: 'Ana' });
    dialog.save(null, () => of({}), on);
    expect(dialog.isOpen()).toBe(false);
    expect(on.saved).toHaveBeenCalledTimes(1);
  });
  it('should start clean when it opens again', () => {
    const dialog = create();
    dialog.open({ id: 1 }, { name: 'Ana' });
    dialog.save('Falta el nombre', () => of({}), handlers());
    dialog.open(null, { name: '' });
    expect([dialog.error(), dialog.editing(), dialog.draft()]).toEqual([null, null, { name: '' }]);
  });

  it('should not send anything when there is a problem', () => {
    const dialog = create();
    const request = vi.fn(() => of({}));
    dialog.open(null, { name: '' });
    dialog.save('Falta el nombre', request, handlers());
    expect(request).not.toHaveBeenCalled();
    expect(dialog.error()).toBe('Falta el nombre');
    expect(dialog.isOpen()).toBe(true);
  });
  it('should stay open with what was written when it fails', () => {
    const dialog = create();
    dialog.open(null, { name: 'Ana' });
    dialog.save(null, () => throwError(() => new Error()), handlers());
    expect([dialog.isOpen(), dialog.saving(), dialog.error()]).toEqual([
      true,
      false,
      'No se guardó',
    ]);
    expect(dialog.draft()).toEqual({ name: 'Ana' });
  });
  it('should ignore a double click while saving', () => {
    const dialog = create();
    const request = vi.fn(() => new Subject());
    dialog.open(null, { name: 'Ana' });
    dialog.save(null, request, handlers());
    dialog.save(null, request, handlers());
    expect(request).toHaveBeenCalledTimes(1);
  });
});
