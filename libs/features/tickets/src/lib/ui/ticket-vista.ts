import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import {
  lucideBan, lucideCheck, lucideChevronDown, lucideChevronUp, lucideExternalLink, lucidePencil,
  lucidePhone, lucidePlay, lucidePrinter, lucideRotateCcw, lucideSend, lucideUndo2,
} from '@ng-icons/lucide';
import { AppBadge, AppButton, AppComposer, AppDataReady, AppDataState, AppDrawer, AppDropdownMenu, AppIconButton } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import {
  ESTADO_TICKET,
  PRIORIDAD_TICKET,
  type TicketDetalle,
  injectComentarTicket,
  injectTicketActividad,
  injectTicketDetalle,
} from '@nova/core/tickets';
import { telefonoUrl } from '@nova/shared/util';
import { injectTicketAcciones, repartirAcciones } from './ticket-acciones';
import { BORRADOR_VACIO, type Borrador, TicketActividad } from './ticket-actividad';
import { TicketReloj } from './ticket-reloj';
import { TicketResolver } from './ticket-resolver';

/**
 * El ticket sin salir de la lista: lo esencial y sus acciones arriba, la conversación en medio y
 * la respuesta siempre abajo. Conformidad, boleta y edición quedan en sus páginas.
 */
@Component({
  selector: 'nv-ticket-vista',
  imports: [
    AppDrawer, AppIconButton, AppButton, AppBadge, AppDataState, AppDataReady, AppDropdownMenu, AppComposer,
    TicketReloj, TicketActividad, TicketResolver,
  ],
  providers: [
    provideIcons({
      lucideBan, lucideCheck, lucideChevronDown, lucideChevronUp, lucideExternalLink, lucidePencil,
      lucidePhone, lucidePlay, lucidePrinter, lucideRotateCcw, lucideSend, lucideUndo2,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer [title]="titulo()" side="right" size="wide" [focusPanel]="true" [open]="ticketId() !== null" (openChange)="$event || cerrar.emit()">
      <app-icon-button appDrawerActions icon="lucideChevronUp" label="Ticket anterior" [disabled]="anterior() === null" (click)="mover(anterior())" />
      <app-icon-button appDrawerActions icon="lucideChevronDown" label="Ticket siguiente" [disabled]="siguiente() === null" (click)="mover(siguiente())" />
      <app-icon-button appDrawerActions icon="lucideExternalLink" label="Abrir página completa" (click)="abrir()" />

      @for (id of mostrados(); track id) {
        <div class="flex h-full min-h-0 flex-col">
          <div class="border-b p-4 empty:hidden">
            <app-data-state [query]="ticket" loadingShape="block" [loadingLines]="3">
              <ng-template appDataReady let-t>
                <div class="flex flex-col gap-3">
                  <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                    <app-badge [tone]="estado(t).tone" [dot]="true">{{ estado(t).label }}</app-badge>
                    <app-badge [tone]="prioridad(t).tone">Prioridad {{ prioridad(t).label.toLowerCase() }}</app-badge>
                    <nv-ticket-reloj [compacto]="true" [tiempo]="t.tiempoTrabajado" [leidoEn]="ticket.dataUpdatedAt()" />
                  </div>
                  @if (t.descripcion) {
                    <p class="line-clamp-2 text-sm wrap-break-word" [title]="t.descripcion">{{ t.descripcion }}</p>
                  }
                  <p class="text-muted-foreground text-sm wrap-break-word">{{ quien(t) }}</p>
                  @if (t.cliente?.telefonos?.length) {
                    <div class="flex flex-wrap gap-2" role="group" aria-label="Teléfonos del cliente">
                      @for (tel of t.cliente!.telefonos; track $index) {
                        <app-button size="sm" variant="outline" leftIcon="lucidePhone" [ariaLabel]="'Llamar a ' + tel.nombre + ', ' + tel.telefono" (click)="llamar(tel.telefono)">
                          {{ tel.telefono }}
                        </app-button>
                      }
                    </div>
                  }
                  @if (t.resumen?.resueltoComo; as como) {
                    <p class="bg-muted/50 rounded-lg border p-2 text-sm wrap-break-word whitespace-pre-line">Solución: {{ como }}</p>
                  }
                  <div class="flex flex-wrap items-center gap-2">
                    @for (accion of botones(); track accion.label) {
                      <app-button size="sm" [variant]="accion.variant ?? 'outline'" [leftIcon]="accion.icon" (click)="accion.run()">
                        {{ accion.label }}
                      </app-button>
                    }
                    <app-dropdown-menu [items]="menu()" variant="outline" size="sm" />
                  </div>
                </div>
              </ng-template>
            </app-data-state>
          </div>
          <div #hilo class="min-h-32 flex-1 overflow-y-auto p-4">
            <nv-ticket-actividad [ticketId]="id" [formulario]="false" />
          </div>
          <div class="border-t p-3">
            <app-composer
              [text]="borrador().texto"
              (textChange)="escribir(id, { texto: $event })"
              [files]="borrador().imagenes"
              (filesChange)="escribir(id, { imagenes: $event })"
              [sending]="comentar.isPending()"
              (sent)="enviar(id)"
            />
          </div>
        </div>
      }
    </app-drawer>
    @for (id of mostrados(); track id) {
      <nv-ticket-resolver [ticketId]="id" [(open)]="resolviendo" />
    }
  `,
})
export class TicketVista {
  private readonly router = inject(Router);
  private readonly veTodos = inject(Authorization).can(CRM_PERMISSION.TICKETS_VER);

  /** `null` la cierra. */
  readonly ticketId = input.required<number | null>();
  /** Los tickets de la página de la lista, en su orden. */
  readonly vecinos = input.required<readonly number[]>();
  readonly borradores = model.required<Readonly<Record<number, Borrador>>>();
  readonly ir = output<number>();
  readonly cerrar = output<void>();

  /** El último abierto: el contenido no desaparece mientras el panel se cierra. */
  private readonly ultimo = linkedSignal<number | null, number | null>({
    source: this.ticketId,
    computation: (id, antes) => id ?? antes?.value ?? null,
  });
  protected readonly mostrados = computed(() => {
    const id = this.ultimo();
    return id === null ? [] : [id];
  });

  /** Dónde estaba en la lista: si sale de la bandeja (resuelto), se sigue desde ahí. */
  private readonly posicion = linkedSignal<{ id: number | null; lista: readonly number[] }, number>({
    source: () => ({ id: this.ultimo(), lista: this.vecinos() }),
    computation: ({ id, lista }, antes) => {
      const i = id === null ? -1 : lista.indexOf(id);
      return i >= 0 ? i : (antes?.value ?? -1);
    },
  });
  private readonly enLista = computed(() => this.vecinos().includes(this.ultimo() ?? 0));
  protected readonly anterior = computed(() => (this.posicion() > 0 ? (this.vecinos()[this.posicion() - 1] ?? null) : null));
  protected readonly siguiente = computed(() => {
    const i = this.posicion();
    return i < 0 ? null : (this.vecinos()[this.enLista() ? i + 1 : i] ?? null);
  });

  protected readonly ticket = injectTicketDetalle(() => this.ultimo() ?? 0, () => this.ultimo() !== null);
  private readonly actividad = injectTicketActividad(() => this.ultimo());
  protected readonly comentar = injectComentarTicket();
  protected readonly resolviendo = signal(false);

  protected readonly titulo = computed(() => {
    const t = this.ticket.data();
    return t ? `#${t.id} · ${t.titulo || 'Sin título'}` : `Ticket #${this.ultimo() ?? ''}`;
  });
  protected readonly borrador = computed(() => this.borradores()[this.ultimo() ?? 0] ?? BORRADOR_VACIO);

  private readonly deEstado = injectTicketAcciones(() => this.resolviendo.set(true));
  private readonly acciones = computed(() => {
    const t = this.ticket.data();
    if (!t) return [];
    return repartirAcciones(this.deEstado(t), [
      { label: 'Boleta', icon: 'lucidePrinter', run: () => this.navegar(t.id, 'boleta') },
      { label: 'Editar', icon: 'lucidePencil', hidden: !(this.veTodos && (t.puedeEditar || t.puedeAsignar)), run: () => this.navegar(t.id, 'editar') },
    ]);
  });
  protected readonly botones = computed(() => this.acciones().filter((a) => !a.menu));
  protected readonly menu = computed(() => this.acciones().filter((a) => a.menu));

  private readonly hilo = viewChild<ElementRef<HTMLElement>>('hilo');

  constructor() {
    // Como en un chat: al abrir o al llegar algo nuevo se ve lo último.
    const ultimaLinea = computed(() => {
      const linea = this.actividad.data()?.lineas.at(-1);
      return linea ? linea.tipo + linea.id : null;
    });
    afterRenderEffect(() => {
      const el = this.hilo()?.nativeElement;
      if (ultimaLinea() && el && this.ticketId() !== null) requestAnimationFrame(() => (el.scrollTop = el.scrollHeight));
    });
  }

  protected estado(t: TicketDetalle) {
    return ESTADO_TICKET[t.estado];
  }

  protected prioridad(t: TicketDetalle) {
    return PRIORIDAD_TICKET[t.prioridad];
  }

  protected quien(t: TicketDetalle): string {
    const tecnicos = [t.tecnico, ...t.apoyos].filter((p) => !!p).map((p) => p.nombre);
    const cliente = t.cliente ? [t.cliente.nombre, t.cliente.sector?.nombre].filter(Boolean).join(' · ') : 'Ticket general';
    return `${cliente} — ${tecnicos.length ? 'Atiende: ' + tecnicos.join(', ') : 'Sin asignar'}`;
  }

  protected llamar(telefono: string): void {
    window.open(telefonoUrl(telefono), '_self');
  }

  protected mover(id: number | null): void {
    if (id !== null) this.ir.emit(id);
  }

  protected abrir(): void {
    const id = this.ultimo();
    if (id !== null) void this.router.navigate(['/tickets', id]);
  }

  private navegar(id: number, pagina: 'boleta' | 'editar'): void {
    void this.router.navigate(['/tickets', id, pagina]);
  }

  protected escribir(id: number, cambio: Partial<Borrador>): void {
    const nuevo = { ...(this.borradores()[id] ?? BORRADOR_VACIO), ...cambio };
    this.borradores.update((todos) => this.conBorrador(todos, id, nuevo));
  }

  /** Si el envío falla, lo escrito se conserva. */
  protected enviar(id: number): void {
    const { texto, imagenes } = this.borrador();
    this.comentar.mutate(
      { id, texto: texto.trim(), imagenes },
      { onSuccess: () => this.borradores.update((todos) => this.conBorrador(todos, id, BORRADOR_VACIO)) },
    );
  }

  /** Un borrador vacío no se guarda: así no pregunta al salir. */
  private conBorrador(todos: Readonly<Record<number, Borrador>>, id: number, borrador: Borrador) {
    const resto = Object.fromEntries(Object.entries(todos).filter(([clave]) => Number(clave) !== id));
    return borrador.texto || borrador.imagenes.length ? { ...resto, [id]: borrador } : resto;
  }
}
