import { Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  Observable,
  Subject,
  catchError,
  combineLatest,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';

export type LoadState<T> =
  { status: 'loading' } | { status: 'error'; error: unknown } | { status: 'ready'; data: T };

const LOADING = { status: 'loading' } as const;

export interface Loadable<T> {
  readonly state: Signal<LoadState<T>>;
  reload(): void;
}

/**
 * Carga datos con estado explícito (cargando / error / listo) y opción de reintentar.
 * Cada parámetro nuevo cancela la petición anterior, así nunca se pinta una respuesta vieja.
 * Debe llamarse en un contexto de inyección.
 */
export function createLoadable<T>(fetch: () => Observable<T>): Loadable<T>;
export function createLoadable<T, P>(
  fetch: (params: P) => Observable<T>,
  params$: Observable<P>,
): Loadable<T>;
export function createLoadable<T, P>(
  fetch: (params: P) => Observable<T>,
  params$: Observable<P> = of(undefined as P),
): Loadable<T> {
  const reload$ = new Subject<void>();
  const state$ = combineLatest([params$, reload$.pipe(startWith(undefined))]).pipe(
    switchMap(([params]) =>
      fetch(params).pipe(
        map((data): LoadState<T> => ({ status: 'ready', data })),
        catchError((error: unknown) => of<LoadState<T>>({ status: 'error', error })),
        startWith<LoadState<T>>(LOADING),
      ),
    ),
  );
  return {
    state: toSignal(state$, { initialValue: LOADING as LoadState<T> }),
    reload: () => reload$.next(),
  };
}
