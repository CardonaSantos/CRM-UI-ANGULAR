import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { AppDataTable, AppStack } from '@nova/app';
import { type ClienteFicha, TICKET_ACTIVO, type TicketCliente } from '../data-access/clientes.models';
import { type Cifra, CifrasStrip } from './cifras-strip';
import { TicketDrawer } from './ticket-drawer';
import { ticketColumns } from './ticket.columns';

/** Pestaña «Tickets»: el historial de soporte del cliente en tabla; al pulsar uno se abre su detalle con los comentarios. */
@Component({
  selector: 'nv-cliente-tab-tickets',
  imports: [AppStack, AppDataTable, CifrasStrip, TicketDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      <nv-cifras-strip [cifras]="cifras()" />
      <app-data-table
        [data]="tickets()"
        [columns]="columns"
        [getRowId]="rowId"
        tableId="cliente-tickets"
        ariaLabel="Tickets de soporte del cliente"
        [exportable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        emptyTitle="Sin tickets de soporte"
        emptyDescription="Cuando alguien reporte una falla de este cliente, aparecerá aquí."
      />
    </app-stack>
    <nv-ticket-drawer [(open)]="abierto" [ticket]="seleccionado()" />
  `,
})
export class ClienteTabTickets {
  readonly cliente = input.required<ClienteFicha>();

  protected readonly columns = ticketColumns();
  protected readonly rowId = (t: TicketCliente) => String(t.id);
  protected readonly abierto = signal(false);
  private readonly seleccion = signal<number | null>(null);

  /** Los que siguen en trabajo primero; dentro de cada grupo, el más reciente arriba. */
  protected readonly tickets = computed(() =>
    [...this.cliente().ticketSoporte].sort((a, b) => {
      const activo = Number(TICKET_ACTIVO.includes(b.estado)) - Number(TICKET_ACTIVO.includes(a.estado));
      return activo || b.fechaApertura.localeCompare(a.fechaApertura);
    }),
  );
  /** Se busca por id para que el panel siga al día si la ficha se recarga. */
  protected readonly seleccionado = computed(() => this.cliente().ticketSoporte.find((t) => t.id === this.seleccion()) ?? null);

  protected readonly cifras = computed<Cifra[]>(() => {
    const tickets = this.cliente().ticketSoporte;
    const activos = tickets.filter((t) => TICKET_ACTIVO.includes(t.estado)).length;
    return [
      { label: 'Tickets', value: tickets.length, kind: 'number' },
      { label: 'Abiertos', value: activos, kind: 'number', tone: activos ? 'warning' : undefined },
      { label: 'Resueltos', value: tickets.filter((t) => t.estado === 'RESUELTA' || t.estado === 'CERRADO').length, kind: 'number', tone: 'success' },
    ];
  });

  protected abrir(ticket: TicketCliente): void {
    this.seleccion.set(ticket.id);
    this.abierto.set(true);
  }
}
