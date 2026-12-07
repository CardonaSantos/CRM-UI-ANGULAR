import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppCombobox, AppComboboxMulti, AppDateRange, type AppDateRangeValue, AppField, AppGrid } from '@nova/app';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import { ESTADOS_FACTURA, ESTADO_FACTURA } from '@nova/core/facturacion';
import { injectReporteCobranza } from '../data-access/reportes.queries';
import type { ReporteCobranzaBody } from '../data-access/reportes.models';
import { diasDe, instanteFin, instanteInicio, sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  pagadas: AppDateRangeValue;
  generadas: AppDateRangeValue;
  cobrador: number | null;
  estados: string[];
}

const VACIO: Filtros = { pagadas: null, generadas: null, cobrador: null, estados: [] };

/** Las facturas con su cobro, por fecha de pago o de generación. */
@Component({
  selector: 'nv-reporte-cobranza',
  imports: [AppCard, AppGrid, AppField, AppCombobox, AppComboboxMulti, AppDateRange, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Cobranza" description="Una factura por renglón. Cada rango de fechas pide el día de inicio y el de fin.">
      <app-grid [cols]="{ base: 1, md: 2 }">
        <app-field label="Pagadas entre" for="rcb-pagadas">
          <app-date-range inputId="rcb-pagadas" placeholder="Cualquier día" [value]="f().pagadas" (valueChange)="poner({ pagadas: $event })" />
        </app-field>
        <app-field label="Generadas entre" for="rcb-generadas">
          <app-date-range inputId="rcb-generadas" placeholder="Cualquier día" [value]="f().generadas" (valueChange)="poner({ generadas: $event })" />
        </app-field>
        <app-field label="Cobrador" for="rcb-cobrador">
          <app-combobox inputId="rcb-cobrador" placeholder="Todos" [options]="cobradorOptions()" [loading]="usuarios.isPending()" [value]="f().cobrador" (valueChange)="poner({ cobrador: $event })" />
        </app-field>
        <app-field label="Estado de la factura" for="rcb-estados">
          <app-combobox-multi inputId="rcb-estados" placeholder="Todos" [options]="estados" [value]="f().estados" (valueChange)="poner({ estados: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReporteCobranza {
  protected readonly VACIO = VACIO;
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly descarga = injectReporteCobranza();

  protected readonly estados = ESTADOS_FACTURA.map((value) => ({ value: value as string, label: ESTADO_FACTURA[value].label ?? value }));
  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly cobradorOptions = computed(() => (this.usuarios.data() ?? []).filter((u) => u.rol === 'COBRADOR').map((u) => ({ value: u.id, label: u.nombre })));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    const pago = diasDe(v.pagadas);
    const alta = diasDe(v.generadas);
    const body: ReporteCobranzaBody = sinVacios({
      startDate: pago.desde ? instanteInicio(pago.desde) : undefined,
      endDate: pago.hasta ? instanteFin(pago.hasta) : undefined,
      startDateG: alta.desde ? instanteInicio(alta.desde) : undefined,
      endDateG: alta.hasta ? instanteFin(alta.hasta) : undefined,
      userId: v.cobrador ?? undefined,
      estados: v.estados,
    });
    this.descarga.mutate(body);
  }
}
