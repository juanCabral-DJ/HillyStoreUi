import { Subject, of, throwError } from 'rxjs';
import { DeleteRequest } from './delete-request';

describe('DeleteRequest', () => {
  const handlers = () => ({ deleted: vi.fn(), failed: vi.fn() });

  it('should delete what was asked and close', () => {
    const removal = new DeleteRequest<{ id: number }>();
    const request = vi.fn(() => of(undefined));
    const on = handlers();
    removal.ask({ id: 7 });
    removal.confirm(request, on);
    expect(request).toHaveBeenCalledWith({ id: 7 });
    expect(removal.target()).toBeNull();
    expect(on.deleted).toHaveBeenCalledTimes(1);
  });
  it('should not delete after cancelling', () => {
    const removal = new DeleteRequest<{ id: number }>();
    const request = vi.fn(() => of(undefined));
    removal.ask({ id: 7 });
    removal.cancel();
    removal.confirm(request, handlers());
    expect(request).not.toHaveBeenCalled();
  });

  it('should be ready to try again when it fails', () => {
    const removal = new DeleteRequest<{ id: number }>();
    const on = handlers();
    removal.ask({ id: 7 });
    removal.confirm(() => throwError(() => new Error()), on);
    expect(on.failed).toHaveBeenCalledTimes(1);
    expect(on.deleted).not.toHaveBeenCalled();
    expect(removal.busy()).toBe(false);
  });
  it('should ignore a double click while deleting', () => {
    const removal = new DeleteRequest<{ id: number }>();
    const request = vi.fn(() => new Subject());
    removal.ask({ id: 7 });
    removal.confirm(request, handlers());
    removal.confirm(request, handlers());
    expect(request).toHaveBeenCalledTimes(1);
  });
});
