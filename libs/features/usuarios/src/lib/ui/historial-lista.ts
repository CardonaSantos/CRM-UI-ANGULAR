import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideDownload, lucideX } from '@ng-icons/lucide';
import {
  AppButton,
  AppDataTable,
  AppDateRange,
  AppIconButton,
  AppSegmented,
  AppSelect,
  injectUrlList,
  urlBoolean,
  urlDay,
  urlEnum,
  type AppDateRangeValue,
  type AppOption,
} from '@nova/app';
import { fromDayString, toDayString } from '@nova/shared/util';
import {
  PARTICIPACION,
  type FiltrosHistorial,
  type HistorialQuery,
  type Participacion,
  type RegistroHistorial,
  type TipoHistorial,
} from '../data-access/historial.models';
import { injectExportarHistorial, injectHistorial } from '../data-access/historial.queries';
import { DESTINO, historialColumns } from './historial.columns';

const TODAS = 'TODAS';

/** Por qué participación se puede filtrar cada tipo (lo mismo que admite el servidor). */
const FILTRABLES: Partial<Record<TipoHistorial, readonly Participacion[]>> = {
  tickets: ['TECNICO', 'CREADOR'],
  instalaciones: ['TECNICO', 'ASESOR', 'CREADOR', 'COMPLETADOR'],
  desinstalaciones: ['TECNICO', 'SOLICITANTE', 'EJECUTOR', 'CREADOR'],
};

/** Un tipo de registro del historial: filtros en la URL, tabla y Excel. */
@Component({
  selector: 'nv-historial-lista',
  imports: [AppDataTable, AppDateRange, AppIconButton, AppSelect, AppSegmented, AppButton],
  providers: [provideIcons({ lucideDownload, lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-3' },
  template: `
    <div class="flex flex-wrap items-center gap-2">
      <div class="flex min-w-0 items-center gap-1">
        <app-date-range class="min-w-56" inputId="historial-fechas" placeholder="Todas las fechas" [value]="rango()" (valueChange)="elegirRango($event)" />
        @if (list.query().desde || list.query().hasta) {
          <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegirRango(null)" />
        }
      </div>
      @if (participaciones().length) {
        <app-select
          class="w-48"
          ariaLabel="Participación"
          [options]="participaciones()"
          [value]="participacion() ?? todas"
          (valueChange)="elegirParticipacion($event)"
        />
      }
      @if (tipo() === 'tickets') {
        <app-segmented
          ariaLabel="Cuáles tickets"
          [options]="alcances"
          [value]="list.query().resueltos ? 'resueltos' : 'todos'"
          (valueChange)="list.patch({ resueltos: $event === 'resueltos' ? true : null })"
        />
      }
      <app-button class="ml-auto" variant="outline" leftIcon="lucideDownload" [loading]="exportar.isPending()" (click)="descargar()">
        Excel
      </app-button>
    </div>
    <app-data-table
      [data]="registros.data()?.data ?? []"
      [columns]="columns()"
      [query]="registros"
      paginationMode="server"
      [totalRows]="registros.data()?.meta?.total"
      [pagination]="list.pagination()"
      (paginationChange)="list.setPagination($event)"
      sortingMode="server"
      [sorting]="orden()"
      (sortingChange)="list.setSorting($event)"
      [clickableRows]="true"
      (rowClick)="abrir($event)"
      [emptyTitle]="list.activeFilters() ? 'Nada coincide con los filtros' : 'Todavía no hay registros'"
    />
  `,
})
export class HistorialLista {
  private readonly router = inject(Router);

  readonly usuarioId = input.required<number>();
  readonly tipo = input.required<TipoHistorial>();

  protected readonly list = injectUrlList({
    desde: urlDay(),
    hasta: urlDay(),
    participacion: urlEnum(Object.keys(PARTICIPACION) as Participacion[]),
    resueltos: urlBoolean(),
  });

  protected readonly todas = TODAS;
  protected readonly alcances = [
    { value: 'todos' as const, label: 'Todos' },
    { value: 'resueltos' as const, label: 'Resueltos' },
  ];

  protected readonly participaciones = computed<AppOption<string>[]>(() => {
    const filtrables = FILTRABLES[this.tipo()];
    if (!filtrables) return [];
    return [{ value: TODAS, label: 'Toda participación' }, ...filtrables.map((p) => ({ value: p, label: PARTICIPACION[p] }))];
  });

  /** La de la URL solo si este tipo la admite: cambiar de pestaña no arrastra un filtro ajeno. */
  protected readonly participacion = computed(() => {
    const actual = this.list.query().participacion;
    return actual && FILTRABLES[this.tipo()]?.includes(actual) ? actual : null;
  });

  private readonly filtros = computed<FiltrosHistorial>(() => {
    const q = this.list.query();
    return {
      desde: q.desde,
      hasta: q.hasta,
      sortDir: q.sortDir ?? 'desc',
      participacion: this.participacion(),
      resueltos: this.tipo() === 'tickets' && q.resueltos ? true : null,
    };
  });

  private readonly consulta = computed<HistorialQuery>(() => ({
    ...this.filtros(),
    page: this.list.query().page,
    limit: this.list.query().limit,
  }));

  protected readonly registros = injectHistorial(
    () => this.usuarioId(),
    () => this.tipo(),
    () => this.consulta(),
  );
  protected readonly exportar = injectExportarHistorial();

  protected readonly columns = computed(() => historialColumns(this.tipo()));
  protected readonly orden = computed(() => [{ id: 'fecha', desc: this.filtros().sortDir === 'desc' }]);
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.list.query().desde);
    const hasta = fromDayString(this.list.query().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.list.patch({ desde: rango ? toDayString(rango[0]) : null, hasta: rango ? toDayString(rango[1]) : null });
  }

  protected elegirParticipacion(valor: string | null): void {
    this.list.patch({ participacion: !valor || valor === TODAS ? null : (valor as Participacion) });
  }

  protected descargar(): void {
    this.exportar.mutate({ id: this.usuarioId(), tipo: this.tipo(), filtros: this.filtros() });
  }

  protected abrir(registro: RegistroHistorial): void {
    void this.router.navigate([DESTINO[this.tipo()], registro.destinoId]);
  }
}
