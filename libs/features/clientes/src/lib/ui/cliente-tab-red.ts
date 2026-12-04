import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideWifi } from '@ng-icons/lucide';
import { AppEmptyState, AppKeyValue, type AppKeyValueItem, AppSecretValue, AppSection, AppStack } from '@nova/app';
import { ESTADO_PPPOE } from '@nova/core/catalogs';
import { type ClienteFicha, estiloDe } from '../data-access/clientes.models';

/**
 * Pestaña «Red»: solo lo que el cliente tiene. La IP se ve pero no se cambia aquí (el acceso lo gestiona PPPoE,
 * cuyas credenciales no se muestran). Sin ningún dato, un aviso corto.
 */
@Component({
  selector: 'nv-cliente-tab-red',
  imports: [AppStack, AppSection, AppKeyValue, AppSecretValue, AppEmptyState],
  providers: [provideIcons({ lucideWifi })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      @if (conexion().length) {
        <app-section title="Conexión">
          <app-key-value [items]="conexion()" />
        </app-section>
      }
      @if (tieneWifi()) {
        <app-section title="Wi-Fi del cliente">
          @if (cliente().ssidRouter) {
            <app-key-value [items]="red()" [columns]="1" />
          }
          @if (cliente().contrasenaWifi) {
            <div class="flex flex-col gap-0.5">
              <span class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Contraseña</span>
              <app-secret-value [value]="cliente().contrasenaWifi" />
            </div>
          }
        </app-section>
      }
      @if (!conexion().length && !tieneWifi()) {
        <app-empty-state title="Sin datos de red" description="Todavía no se ha registrado la conexión de este cliente." icon="lucideWifi" [bordered]="true" />
      }
    </app-stack>
  `,
})
export class ClienteTabRed {
  readonly cliente = input.required<ClienteFicha>();

  protected readonly tieneWifi = computed(() => !!(this.cliente().ssidRouter || this.cliente().contrasenaWifi));
  protected readonly red = computed<AppKeyValueItem[]>(() => [{ label: 'Nombre de la red', value: this.cliente().ssidRouter }]);

  /** Solo los datos que existen. */
  protected readonly conexion = computed<AppKeyValueItem[]>(() => {
    const c = this.cliente();
    const items: AppKeyValueItem[] = [
      { label: 'IP', value: c.IP?.direccion },
      { label: 'Puerta de enlace', value: c.IP?.gateway },
      { label: 'Máscara', value: c.IP?.mascara },
      { label: 'Router', value: c.mikrotik?.nombre },
      { label: 'Cuenta PPPoE', value: c.cuentaPppoe?.usuario },
      { label: 'Estado de la cuenta', value: c.cuentaPppoe ? estiloDe(ESTADO_PPPOE, c.cuentaPppoe.estado).label : null },
    ];
    return items.filter((i) => !!i.value);
  });
}
