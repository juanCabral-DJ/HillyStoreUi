import { Component, ElementRef, OnInit, inject, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SettingsService, ThemeService, WhatsappService } from '../../core';
import { PublicFooterComponent } from './ui/public-footer/public-footer.component';
import { PublicHeaderComponent } from './ui/public-header/public-header.component';
import { WhatsappFabComponent } from './ui/whatsapp-fab/whatsapp-fab.component';

/** Marco de la tienda: conecta ajustes, tema y WhatsApp con la cabecera y el pie. */
@Component({
  selector: 'app-public-shell',
  imports: [RouterOutlet, PublicHeaderComponent, PublicFooterComponent, WhatsappFabComponent],
  templateUrl: './public-shell.component.html',
  styleUrl: './public-shell.component.scss',
})
export class PublicShellComponent implements OnInit {
  protected readonly settings = inject(SettingsService);
  protected readonly theme = inject(ThemeService);
  protected readonly whatsapp = inject(WhatsappService);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  ngOnInit(): void {
    this.settings.load().subscribe();
  }

  /** Con <base href="/"> un ancla normal navegaría al inicio */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.content().nativeElement.focus();
  }
}
