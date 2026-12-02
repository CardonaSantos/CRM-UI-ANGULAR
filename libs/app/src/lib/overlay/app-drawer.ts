import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { HlmSheetImports } from '@nova/ui/sheet';
import { AppConfirm } from './app-confirm';
import { onOverlayState, requestClose } from './guard-close';

/**
 * Panel lateral (off-canvas). Controlado: `[(open)]="menuOpen"`.
 * En móvil lo usa el shell para el menú; en Fase 1 también filtros de `app-page`.
 */
@Component({
  selector: 'app-drawer',
  imports: [HlmSheetImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null', class: 'contents' },
  template: `
    <hlm-sheet #sheet="hlmSheet" [side]="side()" [state]="open() ? 'open' : 'closed'" (stateChanged)="onState($event, sheet)">
      <hlm-sheet-content *hlmSheetPortal="let ctx" closeLabel="Cerrar" [class]="panelClass()">
        <hlm-sheet-header class="border-b">
          <h2 hlmSheetTitle>{{ title() }}</h2>
        </hlm-sheet-header>
        <div class="min-h-0 flex-1 overflow-y-auto" [class.p-4]="padded()"><ng-content /></div>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
export class AppDrawer {
  readonly open = model(false);
  readonly title = input.required<string>();
  readonly side = input<'left' | 'right' | 'top' | 'bottom'>('left');
  /** Padding interno (formularios, detalle). El menú del shell va sin padding. */
  readonly padded = input(false);
  /** `form`: formularios laterales; `wide`: detalle con mucho contenido. En móvil ocupan todo el ancho. */
  readonly size = input<'menu' | 'form' | 'wide'>('menu');
  protected readonly panelClass = computed(() =>
    this.size() === 'form' ? 'gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl' : 'gap-0 p-0',
  );
  /** Con `true`, cerrar (X, Escape, fondo o `requestClose()`) pide confirmación. */
  readonly unsaved = input(false);
  private readonly confirm = inject(AppConfirm);

  /** Para el botón "Cancelar" de un formulario: `(click)="dlg.requestClose()"`. */
  requestClose(): void {
    void requestClose(this, this.confirm);
  }

  protected onState(state: 'open' | 'closed', overlay: { open(): void }): void {
    onOverlayState(state, this, overlay, this.confirm);
  }
}
