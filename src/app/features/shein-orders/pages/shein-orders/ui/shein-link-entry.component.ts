import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { findLinks } from '../data/shein-draft';
import { SheinNoteComponent } from './shein-note.component';

/** Campo para pegar o escribir links de Shein. */
@Component({
  selector: 'app-shein-link-entry',
  imports: [FormsModule, SheinNoteComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'region', 'aria-label': 'Agregar prendas' },
  templateUrl: './shein-link-entry.component.html',
  styleUrl: './shein-link-entry.component.scss',
})
export class SheinLinkEntryComponent {
  readonly entry = model.required<string>();
  readonly error = input<string | null>(null);
  /** Links pegados que ya estaban en el pedido */
  readonly repeatedCount = input(0);
  readonly helpOpen = input(false);

  /** Agregar lo escrito */
  readonly added = output<void>();
  readonly linksPasted = output<string[]>();
  /** Pulsó "Pegar": hay que leer el portapapeles */
  readonly pasteAsked = output<void>();
  readonly repeatedUnits = output<void>();
  readonly repeatedAsNew = output<void>();

  private readonly entryInput = viewChild.required<ElementRef<HTMLInputElement>>('entryInput');

  focus(): void {
    this.entryInput().nativeElement.focus();
  }

  /** Un link pegado entra directo; cualquier otro texto se queda en el campo */
  protected paste(event: ClipboardEvent): void {
    const links = findLinks(event.clipboardData?.getData('text') ?? '');
    if (links.length === 0) return;
    event.preventDefault();
    this.linksPasted.emit(links);
  }
}
