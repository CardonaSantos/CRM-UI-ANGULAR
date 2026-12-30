import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import {
  lucideBanknote,
  lucideChartColumn,
  lucideHardHat,
  lucideLifeBuoy,
  lucideMonitor,
  lucidePencil,
  lucideRoute,
} from '@ng-icons/lucide';
import {
  AppAvatar,
  AppBadge,
  AppDataReady,
  AppDataState,
  AppDetailLayout,
  AppKeyValue,
  AppPage,
  AppSection,
  AppSegmented,
  AppTab,
  formatDateTime,
  injectUrlTab,
  type AppPageAction,
  type AppTabItem,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { ESTADO_USUARIO, ROL_USUARIO, type UsuarioDetalle } from '../data-access/usuarios.models';
import { injectUsuario } from '../data-access/usuarios.queries';
import { HistorialLista } from '../ui/historial-lista';
import { HistorialResumen } from '../ui/historial-resumen';
import { SesionesUsuario } from '../ui/sesiones-usuario';
import { injectUsuarioAcciones } from '../ui/usuario-acciones';

const LISTA = '/usuarios';
const PESTANAS = ['resumen', 'tickets', 'cobros', 'rutas', 'instalaciones', 'sesiones'] as const;

/** Ficha de una persona del equipo: quién es, qué ha hecho y dónde tiene la sesión abierta. */
@Component({
  selector: 'nv-usuario-detail-page',
  imports: [
    AppPage,
    AppDataState,
    AppDataReady,
    AppDetailLayout,
    AppTab,
    AppSection,
    AppAvatar,
    AppBadge,
    AppKeyValue,
    AppSegmented,
    HistorialLista,
    HistorialResumen,
    SesionesUsuario,
  ],
  providers: [
    provideIcons({ lucideBanknote, lucideChartColumn, lucideHardHat, lucideLifeBuoy, lucideMonitor, lucidePencil, lucideRoute }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="usuario" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-detalle>
          <app-detail-layout [tabs]="pestanas(detalle)" [tab]="tab.value()" (tabChange)="tab.set($event)">
            <app-section appDetailSummary title="Cuenta">
              <div class="flex items-center gap-3">
                <app-avatar size="lg" [name]="detalle.nombre" [src]="detalle.avatarUrl" />
                <div class="flex min-w-0 flex-col items-start gap-1">
                  <span class="truncate font-medium">{{ detalle.nombre }}</span>
                  <span class="flex flex-wrap gap-1">
                    <app-badge [tone]="estadoDe(detalle).tone">{{ estadoDe(detalle).label }}</app-badge>
                    <app-badge [tone]="rolDe(detalle).tone">{{ rolDe(detalle).label }}</app-badge>
                  </span>
                </div>
              </div>
              <app-key-value
                [columns]="1"
                [items]="[
                  { label: 'Correo', value: detalle.correo },
                  { label: 'Teléfono', value: detalle.telefono },
                  { label: 'Creado', value: fecha(detalle.creadoEn) },
                ]"
              />
            </app-section>

            <ng-template appTab="resumen">
              <nv-historial-resumen [usuarioId]="detalle.id" />
            </ng-template>
            <ng-template appTab="tickets">
              <nv-historial-lista [usuarioId]="detalle.id" tipo="tickets" />
            </ng-template>
            <ng-template appTab="cobros">
              <div class="flex flex-col gap-3">
                <app-segmented ariaLabel="Registros de cobro" [options]="cobros" [value]="cobro.value()" (valueChange)="cobro.set($event)" />
                @if (cobro.value() === 'pagos') {
                  <nv-historial-lista [usuarioId]="detalle.id" tipo="pagos" />
                } @else {
                  <nv-historial-lista [usuarioId]="detalle.id" tipo="facturas" />
                }
              </div>
            </ng-template>
            <ng-template appTab="rutas">
              <nv-historial-lista [usuarioId]="detalle.id" tipo="rutas" />
            </ng-template>
            <ng-template appTab="instalaciones">
              <div class="flex flex-col gap-3">
                <app-segmented ariaLabel="Trabajos de campo" [options]="trabajos" [value]="trabajo.value()" (valueChange)="trabajo.set($event)" />
                @if (trabajo.value() === 'instalaciones') {
                  <nv-historial-lista [usuarioId]="detalle.id" tipo="instalaciones" />
                } @else {
                  <nv-historial-lista [usuarioId]="detalle.id" tipo="desinstalaciones" />
                }
              </div>
            </ng-template>
            <ng-template appTab="sesiones">
              <nv-sesiones-usuario [usuarioId]="detalle.id" [nombre]="detalle.nombre" [rol]="detalle.rol" [propio]="propio()" />
            </ng-template>
          </app-detail-layout>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class UsuarioDetailPage {
  private readonly router = inject(Router);
  private readonly accionesUsuario = injectUsuarioAcciones();
  private readonly puedeEditar = inject(Authorization).can(CRM_PERMISSION.USUARIOS_EDITAR);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly usuario = injectUsuario(() => this.id());
  protected readonly lista = LISTA;
  protected readonly tab = injectUrlTab(PESTANAS);
  protected readonly cobro = injectUrlTab(['pagos', 'facturas'], 'cobro');
  protected readonly trabajo = injectUrlTab(['instalaciones', 'desinstalaciones'], 'trabajo');
  protected readonly cobros = [
    { value: 'pagos' as const, label: 'Pagos cobrados' },
    { value: 'facturas' as const, label: 'Facturas generadas' },
  ];
  protected readonly trabajos = [
    { value: 'instalaciones' as const, label: 'Instalaciones' },
    { value: 'desinstalaciones' as const, label: 'Desinstalaciones' },
  ];

  protected readonly fecha = formatDateTime;
  protected readonly estadoDe = (u: UsuarioDetalle) => ESTADO_USUARIO[u.estado];
  protected readonly rolDe = (u: UsuarioDetalle) => ROL_USUARIO[u.rol];

  protected readonly titulo = computed(() => this.usuario.data()?.nombre || 'Usuario');
  protected readonly migas = computed(() => [{ label: 'Usuarios', link: LISTA }, { label: this.titulo() }]);
  protected readonly propio = computed(() => {
    const usuario = this.usuario.data();
    return !!usuario && this.accionesUsuario.esPropio(usuario);
  });
  protected readonly acciones = computed<readonly AppPageAction[]>(() => [
    {
      label: 'Editar',
      icon: 'lucidePencil',
      primary: true,
      hidden: !this.puedeEditar || !this.usuario.data(),
      run: () => void this.router.navigate([LISTA, this.id(), 'editar']),
    },
  ]);

  protected pestanas(u: UsuarioDetalle): readonly AppTabItem[] {
    return [
      { id: 'resumen', label: 'Resumen', icon: 'lucideChartColumn' },
      { id: 'tickets', label: 'Tickets', icon: 'lucideLifeBuoy' },
      { id: 'cobros', label: 'Cobros', icon: 'lucideBanknote' },
      { id: 'rutas', label: 'Rutas', icon: 'lucideRoute' },
      { id: 'instalaciones', label: 'Instalaciones', icon: 'lucideHardHat' },
      { id: 'sesiones', label: 'Sesiones', icon: 'lucideMonitor', badge: u.sesionesActivas || undefined },
    ];
  }
}
