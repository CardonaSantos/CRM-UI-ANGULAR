import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { AppAlert, AppButton } from '@nova/app';
import { injectTicketsList } from '@nova/core/tickets';

/** Al crear: avisa si el cliente elegido ya tiene tickets sin cerrar, para no repetirlos. */
@Component({
  selector: 'nv-ticket-abiertos-cliente',
  imports: [AppAlert, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'empty:hidden' },
  template: `
    @if (abiertos().length) {
      <app-alert tone="warning">
        {{ texto() }}
        @for (t of abiertos(); track t.id) {
          <app-button appAlertActions variant="outline" size="sm" [ariaLabel]="'Ver el ticket ' + t.id + ' en otra pestaña'" (click)="ver(t.id)">
            Ver #{{ t.id }}
          </app-button>
        }
      </app-alert>
    }
  `,
})
export class TicketAbiertosCliente {
  private readonly router = inject(Router);
  readonly clienteId = input.required<number | null>();

  private readonly consulta = injectTicketsList(
    () => ({ clienteId: this.clienteId() ?? undefined, bandeja: 'ACTIVOS', page: 1, limit: 3 }),
    () => this.clienteId() !== null,
  );

  /** Mientras llega la respuesta del cliente nuevo no se muestran los del anterior. */
  protected readonly abiertos = computed(() => this.consulta.data()?.data.filter((t) => t.cliente?.id === this.clienteId()) ?? []);
  protected readonly texto = computed(() => {
    const [primero] = this.abiertos();
    const total = this.consulta.data()?.meta.total ?? 0;
    return total === 1
      ? `Este cliente ya tiene un ticket sin cerrar: «${primero.titulo || 'Sin título'}».`
      : `Este cliente ya tiene ${total} tickets sin cerrar.`;
  });

  /** En otra pestaña: lo que se está escribiendo no se pierde. */
  protected ver(id: number): void {
    window.open(this.router.serializeUrl(this.router.createUrlTree(['/tickets', id])), '_blank', 'noopener');
  }
}
