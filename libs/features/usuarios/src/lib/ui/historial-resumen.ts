import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  lucideBanknote,
  lucideCircleCheck,
  lucideClock,
  lucideFilePlus,
  lucideHardHat,
  lucideLifeBuoy,
  lucideRoute,
  lucideUnplug,
} from '@ng-icons/lucide';
import { AppDataState, AppGrid, AppSegmented, AppStatCard, injectUrlState, urlEnum } from '@nova/app';
import { toDayString } from '@nova/shared/util';
import type { PeriodoHistorial } from '../data-access/historial.models';
import { injectResumenHistorial } from '../data-access/historial.queries';

const PERIODOS = ['mes', 'anterior', 'anio', 'todo'] as const;
type Periodo = (typeof PERIODOS)[number];

/** Días del periodo en la hora local; `todo` no envía fechas. */
export function diasDelPeriodo(periodo: Periodo, hoy: Date): PeriodoHistorial {
  const [anio, mes] = [hoy.getFullYear(), hoy.getMonth()];
  const rango = (desde: Date, hasta: Date) => ({ desde: toDayString(desde), hasta: toDayString(hasta) });
  if (periodo === 'mes') return rango(new Date(anio, mes, 1), new Date(anio, mes + 1, 0));
  if (periodo === 'anterior') return rango(new Date(anio, mes - 1, 1), new Date(anio, mes, 0));
  if (periodo === 'anio') return rango(new Date(anio, 0, 1), new Date(anio, 11, 31));
  return {};
}

/** Las cifras de la persona en el periodo elegido. */
@Component({
  selector: 'nv-historial-resumen',
  imports: [AppDataState, AppGrid, AppSegmented, AppStatCard],
  providers: [
    provideIcons({
      lucideBanknote,
      lucideCircleCheck,
      lucideClock,
      lucideFilePlus,
      lucideHardHat,
      lucideLifeBuoy,
      lucideRoute,
      lucideUnplug,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-3' },
  template: `
    <app-segmented ariaLabel="Periodo" [options]="opciones" [value]="periodo()" (valueChange)="elegir($event)" />
    @if (resumen.isError()) {
      <app-data-state [query]="resumen" />
    } @else {
      @let r = resumen.data();
      <app-grid [cols]="{ base: 1, sm: 2, xl: 3 }">
        <app-stat-card title="Tickets resueltos" icon="lucideCircleCheck" tone="success" [loading]="resumen.isPending()" [value]="r?.ticketsResueltos ?? null" />
        <app-stat-card title="Tickets registrados" icon="lucideLifeBuoy" [loading]="resumen.isPending()" [value]="r?.ticketsCreados ?? null" />
        <app-stat-card title="Tickets pendientes" icon="lucideClock" tone="warning" hint="A hoy" [loading]="resumen.isPending()" [value]="r?.ticketsPendientes ?? null" />
        <app-stat-card title="Cobrado" format="money" icon="lucideBanknote" tone="success" [hint]="pagos()" [loading]="resumen.isPending()" [value]="r?.pagos?.monto ?? null" />
        <app-stat-card title="Facturas generadas a mano" icon="lucideFilePlus" [loading]="resumen.isPending()" [value]="r?.facturasCreadas ?? null" />
        <app-stat-card title="Rutas de cobro asignadas" icon="lucideRoute" hint="A hoy" [loading]="resumen.isPending()" [value]="r?.rutas ?? null" />
        <app-stat-card title="Instalaciones completadas" icon="lucideHardHat" hint="Como técnico" [loading]="resumen.isPending()" [value]="r?.instalaciones ?? null" />
        <app-stat-card title="Desinstalaciones completadas" icon="lucideUnplug" hint="Como técnico" [loading]="resumen.isPending()" [value]="r?.desinstalaciones ?? null" />
      </app-grid>
    }
  `,
})
export class HistorialResumen {
  readonly usuarioId = input.required<number>();

  private readonly url = injectUrlState({ periodo: urlEnum(PERIODOS, 'mes') });
  protected readonly periodo = computed(() => this.url.value().periodo);
  protected readonly opciones = [
    { value: 'mes' as const, label: 'Este mes' },
    { value: 'anterior' as const, label: 'Mes pasado' },
    { value: 'anio' as const, label: 'Este año' },
    { value: 'todo' as const, label: 'Todo' },
  ];

  protected readonly resumen = injectResumenHistorial(
    () => this.usuarioId(),
    () => diasDelPeriodo(this.periodo(), new Date()),
  );

  protected readonly pagos = computed(() => {
    const cantidad = this.resumen.data()?.pagos.cantidad;
    return cantidad === undefined ? undefined : cantidad === 1 ? '1 pago' : `${cantidad} pagos`;
  });

  protected elegir(periodo: Periodo): void {
    this.url.patch({ periodo });
  }
}
