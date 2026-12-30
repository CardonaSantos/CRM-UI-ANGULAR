import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePhone } from '@ng-icons/lucide';
import { AppBadge, AppButton } from '@nova/app';
import { telefonoUrl } from '@nova/shared/util';
import { RELACION_CONTACTO, type TelefonoCliente } from './telefono-cliente.models';

/** Los números de un cliente, cada uno con su botón para llamar. */
@Component({
  selector: 'app-telefonos-cliente',
  imports: [AppBadge, AppButton],
  providers: [provideIcons({ lucidePhone })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-2' },
  template: `
    @if (visibles().length) {
      <ul class="flex flex-col gap-2" aria-label="Teléfonos del cliente">
        @for (t of visibles(); track $index) {
          <li class="flex items-center justify-between gap-2 rounded-lg border p-2">
            <div class="flex min-w-0 flex-col gap-0.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-semibold tabular-nums">{{ t.telefono }}</span>
                @if (t.esPrincipal) {
                  <app-badge tone="info">Principal</app-badge>
                }
                @if (mensajes() && t.whatsapp) {
                  <app-badge tone="success">WhatsApp</app-badge>
                }
              </div>
              <span class="text-muted-foreground text-xs wrap-break-word">{{ quien(t) }}</span>
              @if (t.nota) {
                <span class="text-muted-foreground text-xs wrap-break-word">{{ t.nota }}</span>
              }
            </div>
            <app-button size="sm" variant="outline" leftIcon="lucidePhone" [ariaLabel]="'Llamar a ' + t.nombre + ', ' + t.telefono" (click)="llamar(t.telefono)">
              Llamar
            </app-button>
          </li>
        }
      </ul>
    } @else {
      <p class="text-muted-foreground text-sm">Sin teléfono</p>
    }
    @if (compacto() && telefonos().length > 1) {
      <app-button class="self-start" size="sm" variant="ghost" (click)="abierto.set(!abierto())">
        {{ abierto() ? 'Ver solo el principal' : 'Más números (' + (telefonos().length - 1) + ')' }}
      </app-button>
    }
  `,
})
export class TelefonosCliente {
  readonly telefonos = input.required<readonly TelefonoCliente[]>();
  /** Para listas: muestra el primero y deja abrir los demás. */
  readonly compacto = input(false);
  /** Marca los números que reciben mensajes. */
  readonly mensajes = input(false);

  /** Vuelve a cerrarse cuando el componente pasa a otro cliente. */
  protected readonly abierto = linkedSignal({ source: this.telefonos, computation: () => false });
  protected readonly visibles = computed(() => (this.compacto() && !this.abierto() ? this.telefonos().slice(0, 1) : this.telefonos()));

  protected quien(t: TelefonoCliente): string {
    const relacion = RELACION_CONTACTO[t.relacion];
    return t.nombre === relacion ? relacion : `${t.nombre} · ${relacion}`;
  }

  protected llamar(telefono: string): void {
    window.open(telefonoUrl(telefono), '_self');
  }
}
