import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  lucideCircleX,
  lucideFlag,
  lucidePencil,
  lucidePin,
  lucidePinOff,
  lucidePlus,
  lucideRefreshCw,
  lucideRotateCcw,
  lucideUserCog,
} from '@ng-icons/lucide';
import {
  AppAvatar,
  AppBadge,
  AppDataReady,
  AppDataState,
  AppDrawer,
  AppGallery,
  AppIconBadge,
  AppKeyValue,
  type AppKeyValueItem,
  AppStack,
  formatDateTime,
} from '@nova/app';
import { injectActividadTicket } from '../data-access/clientes.queries';
import { ESTADO_TICKET, EVENTO_TICKET, PRIORIDAD_TICKET, type TicketCliente, estiloDe } from '../data-access/clientes.models';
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
 * Detalle de un ticket del cliente en un panel lateral: estado, fechas, personas, solución y toda su actividad.
 * La actividad (cambios y comentarios, con sus imágenes) se pide al abrir el panel.
 */
@Component({
  selector: 'nv-ticket-drawer',
  imports: [AppDrawer, AppStack, AppBadge, AppKeyValue, AppAvatar, AppDataState, AppDataReady, AppGallery, AppIconBadge],
  providers: [
    provideIcons({
      lucideCircleX,
      lucideFlag,
      lucidePencil,
      lucidePin,
      lucidePinOff,
      lucidePlus,
      lucideRefreshCw,
      lucideRotateCcw,
      lucideUserCog,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer [title]="'Ticket #' + (ticket()?.id ?? '')" side="right" size="wide" [padded]="true" [(open)]="open">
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
            <h4 class="text-sm font-semibold">Actividad del ticket ({{ lineas().length }})</h4>
            <app-data-state [query]="actividad" loadingShape="block" emptyTitle="Sin actividad todavía">
              <ng-template appDataReady>
                <div class="flex max-h-120 flex-col gap-4 overflow-y-auto pe-1">
                @for (a of lineas(); track a.id) {
                  @if (a.tipo === 'EVENTO') {
                    <article class="flex items-start gap-3">
                      <app-icon-badge [icon]="a.meta.icon" [tone]="a.meta.tone" size="sm" />
                      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                        <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                          <span class="text-sm font-medium">
                            {{ a.meta.label }} <span class="text-muted-foreground font-normal">· {{ a.autor.nombre }}</span>
                          </span>
                          <time class="text-muted-foreground text-xs tabular-nums">{{ fecha(a.fecha) }}</time>
                        </div>
                        @if (a.texto) {
                          <p class="text-muted-foreground text-xs break-words">{{ a.texto }}</p>
                        }
                      </div>
                    </article>
                  } @else {
                    <article class="flex gap-3">
                      <app-avatar [name]="a.autor.nombre" [src]="a.autor.avatarUrl" />
                      <div class="bg-card flex min-w-0 flex-1 flex-col gap-2 rounded-lg border px-3 py-2">
                        <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                          <span class="text-sm font-medium">{{ a.autor.nombre }}</span>
                          <time class="text-muted-foreground text-xs tabular-nums">
                            {{ fecha(a.fecha) }}@if (a.editadoEn) {
                              · editado
                            }
                          </time>
                        </div>
                        @if (a.eliminado) {
                          <p class="text-muted-foreground text-sm italic">Comentario eliminado</p>
                        } @else {
                          @if (a.texto) {
                            <p class="text-sm break-words whitespace-pre-line">{{ a.texto }}</p>
                          }
                          @if (a.fotos.length) {
                            <app-gallery [items]="a.fotos" [compact]="true" />
                          }
                        }
                      </div>
                    </article>
                  }
                }
                </div>
              </ng-template>
            </app-data-state>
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
  /** Solo se pide con el panel abierto. */
  protected readonly actividad = injectActividadTicket(
    () => this.ticket()?.id ?? null,
    () => this.open(),
  );
  /** Del más antiguo al más reciente, como una conversación; con la forma lista para pintar. */
  protected readonly lineas = computed(() =>
    (this.actividad.data()?.data ?? []).map((a) =>
      a.tipo === 'EVENTO'
        ? { ...a, meta: EVENTO_TICKET[a.evento] ?? { label: 'Cambio en el ticket', icon: 'lucidePencil', tone: 'neutral' as const } }
        : { ...a, fotos: a.imagenes.map((i, n) => ({ id: i.id, src: i.url, title: `Imagen ${n + 1} de ${a.autor.nombre}` })) },
    ),
  );
}
