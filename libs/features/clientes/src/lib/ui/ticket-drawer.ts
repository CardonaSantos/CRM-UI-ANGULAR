import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { AppAvatar, AppBadge, AppDrawer, AppEmptyState, AppKeyValue, type AppKeyValueItem, AppStack, formatDateTime } from '@nova/app';
import { ESTADO_TICKET, PRIORIDAD_TICKET, type TicketCliente, estiloDe } from '../data-access/clientes.models';
import { duracionTexto } from './cliente-ficha-datos';

/** Los datos de un ticket que se pueden ver aquí, en etiqueta y valor. */
export function datosTicket(t: TicketCliente): AppKeyValueItem[] {
  return [
    { label: 'Apertura', value: t.fechaApertura, kind: 'datetime' },
    { label: 'Inicio de la atención', value: t.fechaInicioAtencion, kind: 'datetime' },
    { label: 'Resuelto por el técnico', value: t.fechaResolucionTecnico, kind: 'datetime' },
    { label: 'Cierre', value: t.fechaCierre, kind: 'datetime' },
    { label: 'Técnico', value: t.tecnico?.nombre ?? 'Sin asignar' },
    { label: 'Creado por', value: t.creadoPro?.nombre ?? 'Bot o sistema' },
    { label: 'Acompañantes', value: t.acompanantes.map((a) => a.nombre).join(', ') || null },
    { label: 'Duración total', value: duracionTexto(t.resumen?.tiempoTotalMinutos) },
  ].filter((i) => i.value !== null && i.value !== undefined && i.value !== '') as AppKeyValueItem[];
}

/**
 * Detalle de un ticket del cliente en un panel lateral: estado, fechas, personas, solución y todos los comentarios.
 * Los comentarios con imágenes llegarán cuando el servidor las incluya en la ficha.
 */
@Component({
  selector: 'nv-ticket-drawer',
  imports: [AppDrawer, AppStack, AppBadge, AppKeyValue, AppAvatar, AppEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer [title]="'Ticket #' + (ticket()?.id ?? '')" side="right" size="form" [padded]="true" [(open)]="open">
      @if (ticket(); as t) {
        <app-stack gap="md">
          <div class="flex flex-col gap-2">
            <h3 class="text-base font-semibold break-words">{{ t.titulo || 'Ticket sin título' }}</h3>
            <div class="flex flex-wrap gap-2">
              <app-badge [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
              <app-badge [tone]="prioridad().tone">Prioridad {{ prioridad().label?.toLowerCase() }}</app-badge>
              @if (t.resumen?.reabierto) {
                <app-badge tone="warning">Reabierto</app-badge>
              }
              @for (e of t.etiquetas; track e.id) {
                <app-badge appearance="outline">{{ e.nombre }}</app-badge>
              }
            </div>
          </div>

          @if (t.descripcion) {
            <section class="flex flex-col gap-1">
              <h4 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Descripción</h4>
              <p class="text-sm whitespace-pre-line">{{ t.descripcion }}</p>
            </section>
          }

          <app-key-value [items]="datos()" [columns]="1" />

          @if (t.resumen?.resueltoComo; as solucion) {
            <section class="bg-muted/60 flex flex-col gap-1 rounded-lg px-3 py-2">
              <h4 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Solución</h4>
              <p class="text-sm whitespace-pre-line">{{ solucion }}</p>
            </section>
          }
          @if (t.resumen?.notasInternas; as notas) {
            <section class="flex flex-col gap-1">
              <h4 class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Notas internas</h4>
              <p class="text-sm whitespace-pre-line">{{ notas }}</p>
            </section>
          }

          <section class="flex flex-col gap-3">
            <h4 class="text-sm font-semibold">Comentarios ({{ t.seguimientos.length }})</h4>
            @for (c of comentarios(); track c.id) {
              <article class="flex gap-3">
                <app-avatar [name]="c.usuario.nombre" />
                <div class="bg-card flex min-w-0 flex-1 flex-col gap-1 rounded-lg border px-3 py-2">
                  <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                    <span class="text-sm font-medium">{{ c.usuario.nombre }}</span>
                    <time class="text-muted-foreground text-xs tabular-nums">{{ fecha(c.creadoEn) }}</time>
                  </div>
                  <p class="text-sm break-words whitespace-pre-line">{{ c.descripcion }}</p>
                </div>
              </article>
            } @empty {
              <app-empty-state title="Sin comentarios" size="sm" />
            }
          </section>
        </app-stack>
      }
    </app-drawer>
  `,
})
export class TicketDrawer {
  readonly open = model(false);
  readonly ticket = input<TicketCliente | null>(null);

  protected readonly fecha = formatDateTime;
  protected readonly estado = computed(() => estiloDe(ESTADO_TICKET, this.ticket()?.estado));
  protected readonly prioridad = computed(() => estiloDe(PRIORIDAD_TICKET, this.ticket()?.prioridad));
  protected readonly datos = computed(() => (this.ticket() ? datosTicket(this.ticket()!) : []));
  /** Del más antiguo al más reciente, como una conversación. */
  protected readonly comentarios = computed(() => [...(this.ticket()?.seguimientos ?? [])].sort((a, b) => a.creadoEn.localeCompare(b.creadoEn)));
}
