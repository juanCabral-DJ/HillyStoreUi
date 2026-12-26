import { Component, ElementRef, OnInit, inject, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SettingsService } from '../../core';
import { PublicFooterComponent } from './public-footer/public-footer.component';
import { PublicHeaderComponent } from './public-header/public-header.component';
import { WhatsappFabComponent } from './whatsapp-fab/whatsapp-fab.component';

@Component({
  selector: 'app-public-shell',
  standalone: true,
  imports: [RouterOutlet, PublicHeaderComponent, PublicFooterComponent, WhatsappFabComponent],
  templateUrl: './public-shell.component.html',
  styleUrl: './public-shell.component.scss',
})
export class PublicShellComponent implements OnInit {
  private readonly settingsService = inject(SettingsService);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  ngOnInit(): void {
    this.settingsService.load().subscribe();
  }

  /** Con <base href="/"> un ancla normal navegaría al inicio */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.content().nativeElement.focus();
  }
}
