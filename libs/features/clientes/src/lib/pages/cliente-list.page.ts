import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideScissors, lucideTrash2 } from '@ng-icons/lucide';
import { AppButton, AppDataTable, AppPage, injectUrlList, urlBoolean, urlEnum, urlId } from '@nova/app';
import { CUENTA_PPPOE, ESTADOS_CLIENTE, ESTADOS_COBRANZA, type Cliente, type ClientesQuery } from '../data-access/clientes.models';
import { injectClientesList } from '../data-access/clientes.queries';
import { injectClienteAcciones } from '../ui/cliente-acciones';
import { ClienteFiltros } from '../ui/cliente-filtros';
import { ClienteResumen } from '../ui/cliente-resumen';
import { clienteColumns } from '../ui/cliente.columns';

/** Lista de clientes: filtros y columnas elegidas por el usuario, con las cifras de la cartera arriba. */
@Component({
  selector: 'nv-cliente-list-page',
  imports: [AppPage, AppDataTable, AppButton, ClienteFiltros, ClienteResumen],
  providers: [provideIcons({ lucideScissors, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Clientes" backLink="/" [breadcrumbs]="[{ label: 'Inicio', link: '/' }, { label: 'Clientes' }]">
      <nv-cliente-resumen [resumen]="clientes.data()?.resumen" [cargando]="clientes.isPending()" />
      <section aria-label="Filtros" class="bg-card flex flex-col gap-2 rounded-xl border p-2 shadow-xs sm:flex-row sm:items-start">
        <nv-cliente-filtros [value]="list.query()" (changed)="list.patch($event)" />
        @if (list.activeFilters() > 0) {
          <app-button variant="ghost" leftIcon="lucideRotateCcw" (click)="list.reset()">Limpiar filtros</app-button>
        }
      </section>
      <app-data-table
        [data]="clientes.data()?.data ?? []"
        [columns]="columns"
        [query]="clientes"
        [getRowId]="rowId"
        tableId="clientes"
        paginationMode="server"
        [totalRows]="clientes.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar por nombre, teléfono, DPI, IP, ID o dirección…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [exportable]="false"
        ariaLabel="Clientes"
        [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay clientes'"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class ClienteListPage {
  private readonly acciones = injectClienteAcciones();

  protected readonly list = injectUrlList({
    departamentoId: urlId(),
    municipioId: urlId(),
    sectorId: urlId(),
    zonaId: urlId(),
    servicioInternetId: urlId(),
    routerId: urlId(),
    asesorId: urlId(),
    estado: urlEnum(ESTADOS_CLIENTE),
    estadoCobranza: urlEnum(ESTADOS_COBRANZA),
    conSaldo: urlBoolean(),
    excluidoCorte: urlBoolean(),
    pppoe: urlEnum(CUENTA_PPPOE),
  });

  /** Esta ruta no ordena por columna: un `sortBy` en la URL no se envía (el servidor respondería 400). */
  private readonly consulta = computed<ClientesQuery>(() => {
    const { sortBy: _omitido, sortDir, ...consulta } = this.list.query();
    return { ...consulta, sortDir: sortDir ?? undefined };
  });
  protected readonly clientes = injectClientesList(() => this.consulta());
  protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());

  protected readonly rowId = (c: Cliente) => String(c.id);
  protected readonly columns = clienteColumns((cliente) => this.acciones.menu(cliente));
}
