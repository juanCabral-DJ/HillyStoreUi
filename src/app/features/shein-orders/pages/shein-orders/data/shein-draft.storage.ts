import { Injectable, inject } from '@angular/core';
import { PlatformService } from '../../../../../core/platform';
import { DRAFT_KEY, SheinDraft, parseDraft } from './shein-draft';

/** Guarda el pedido sin enviar en este dispositivo. */
@Injectable({ providedIn: 'root' })
export class SheinDraftStorage {
  private readonly platform = inject(PlatformService);

  read(): SheinDraft | null {
    return parseDraft(this.platform.getStorageItem(DRAFT_KEY));
  }

  write(draft: SheinDraft): void {
    this.platform.setStorageItem(DRAFT_KEY, JSON.stringify(draft));
  }
}
