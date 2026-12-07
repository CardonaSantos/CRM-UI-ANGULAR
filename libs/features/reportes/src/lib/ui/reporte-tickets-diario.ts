import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppCombobox, AppComboboxMulti, AppDateRange, type AppDateRangeValue, AppField, AppGrid } from '@nova/app';
import { PRIORIDADES_TICKET, PRIORIDAD_TICKET, injectTicketsOpciones } from '@nova/core/tickets';
import { injectReporteTicketsDiario } from '../data-access/reportes.queries';
import { ESTADOS_TICKET_REPORTE, MODOS_FECHA_TICKET, diasDe, sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  dias: AppDateRangeValue;
  modo: string | null;
  tecnico: number | null;
  estados: string[];
  prioridades: string[];
}

const hoy = (): AppDateRangeValue => {
  const d = new Date();
  return [d, d];
};
const inicial = (): Filtros => ({ dias: hoy(), modo: null, tecnico: null, estados: [], prioridades: [] });

/** Cada ticket que se movió en el día (o en el rango), con su recorrido. */
@Component({
  selector: 'nv-reporte-tickets-diario',
  imports: [AppCard, AppGrid, AppField, AppCombobox, AppComboboxMulti, AppDateRange, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Tickets por día" description="El detalle de cada ticket del día elegido; con un rango, de todos esos días.">
      <app-grid [cols]="{ base: 1, md: 2, lg: 3 }">
        <app-field label="Días" for="rd-dias">
          <app-date-range inputId="rd-dias" placeholder="Elegir días" [value]="f().dias" (valueChange)="poner({ dias: $event })" />
        </app-field>
        <app-field label="Qué tickets entran" for="rd-modo">
          <app-combobox inputId="rd-modo" placeholder="Con actividad ese día" [options]="modos" [value]="f().modo" (valueChange)="poner({ modo: $event })" />
        </app-field>
        <app-field label="Técnico" for="rd-tecnico">
          <app-combobox inputId="rd-tecnico" placeholder="Todos" [options]="tecnicoOptions()" [loading]="opciones.isPending()" [value]="f().tecnico" (valueChange)="poner({ tecnico: $event })" />
        </app-field>
        <app-field label="Estado" for="rd-estados">
          <app-combobox-multi inputId="rd-estados" placeholder="Todos" [options]="estados" [value]="f().estados" (valueChange)="poner({ estados: $event })" />
        </app-field>
        <app-field label="Prioridad" for="rd-prioridades">
          <app-combobox-multi inputId="rd-prioridades" placeholder="Todas" [options]="prioridades" [value]="f().prioridades" (valueChange)="poner({ prioridades: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(inicial())" />
    </app-card>
  `,
})
export class ReporteTicketsDiario {
  protected readonly inicial = inicial;
  protected readonly f = signal<Filtros>(inicial());
  protected readonly descarga = injectReporteTicketsDiario();

  protected readonly modos = MODOS_FECHA_TICKET;
  protected readonly estados = ESTADOS_TICKET_REPORTE;
  protected readonly prioridades = PRIORIDADES_TICKET.map((value) => ({ value: value as string, label: PRIORIDAD_TICKET[value].label }));
  protected readonly opciones = injectTicketsOpciones();
  protected readonly tecnicoOptions = computed(() => (this.opciones.data()?.tecnicos ?? []).map((t) => ({ value: t.id, label: t.nombre })));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    const { desde, hasta } = diasDe(v.dias);
    this.descarga.mutate(
      sinVacios({
        fechaInicio: desde,
        fechaFin: hasta,
        modoFecha: v.modo ?? undefined,
        tecnicoId: v.tecnico ?? undefined,
        estados: v.estados,
        prioridades: v.prioridades,
      }),
    );
  }
}
