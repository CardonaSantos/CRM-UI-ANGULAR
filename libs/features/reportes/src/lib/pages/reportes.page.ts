import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppPage, AppPageTabs, AppSegmented, injectUrlTab } from '@nova/app';
import { ReporteClientes } from '../ui/reporte-clientes';
import { ReporteCobranza } from '../ui/reporte-cobranza';
import { ReporteFacturacion } from '../ui/reporte-facturacion';
import { ReporteTickets } from '../ui/reporte-tickets';
import { ReporteTicketsDiario } from '../ui/reporte-tickets-diario';

const PESTANAS = ['clientes', 'facturacion', 'tickets', 'cobranza', 'tickets-diario'] as const;

/** Archivos de Excel con lo que el servidor sabe de clientes, facturación, tickets y cobranza. */
@Component({
  selector: 'nv-reportes-page',
  imports: [AppPage, AppPageTabs, AppSegmented, ReporteClientes, ReporteFacturacion, ReporteTickets, ReporteCobranza, ReporteTicketsDiario],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Reportes" backLink="/" [breadcrumbs]="[{ label: 'Reportes' }]">
      <app-segmented appPageTabs ariaLabel="Qué reporte descargar" [options]="vistas" [value]="tab.value()" (valueChange)="tab.set($event)" />
      @switch (tab.value()) {
        @case ('clientes') { <nv-reporte-clientes /> }
        @case ('facturacion') { <nv-reporte-facturacion /> }
        @case ('tickets') { <nv-reporte-tickets /> }
        @case ('cobranza') { <nv-reporte-cobranza /> }
        @case ('tickets-diario') { <nv-reporte-tickets-diario /> }
      }
    </app-page>
  `,
})
export class ReportesPage {
  protected readonly vistas = [
    { value: 'clientes', label: 'Clientes' },
    { value: 'facturacion', label: 'Facturación' },
    { value: 'tickets', label: 'Tickets' },
    { value: 'cobranza', label: 'Cobranza' },
    { value: 'tickets-diario', label: 'Tickets por día' },
  ] as const;
  protected readonly tab = injectUrlTab(PESTANAS);
}
