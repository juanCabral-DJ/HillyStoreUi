import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime } from 'rxjs';

const SEARCH_DEBOUNCE_MS = 400;

/** Buscador del catálogo: avisa una vez cuando se deja de escribir. */
@Component({
  selector: 'app-catalog-search',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'search' },
  templateUrl: './catalog-search.component.html',
  styleUrl: './catalog-search.component.scss',
})
export class CatalogSearchComponent {
  /** Búsqueda aplicada */
  readonly value = input.required<string>();
  readonly searched = output<string>();

  protected readonly text = signal('');
  private readonly typing$ = new Subject<void>();

  constructor() {
    // Atrás/Adelante actualizan el buscador, sin borrar el espacio que se está escribiendo
    effect(() => {
      const value = this.value();
      untracked(() => {
        if (this.text().trim() !== value) this.text.set(value);
      });
    });
    this.typing$
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), takeUntilDestroyed())
      .subscribe(() => this.submit());
  }

  protected type(text: string): void {
    this.text.set(text);
    this.typing$.next();
  }

  protected submit(): void {
    const text = this.text().trim();
    if (text !== this.value()) this.searched.emit(text);
  }

  protected clear(): void {
    this.text.set('');
    this.submit();
  }
}
