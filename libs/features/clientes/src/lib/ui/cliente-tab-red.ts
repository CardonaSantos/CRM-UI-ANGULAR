import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePencil } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppKeyValue, AppSecretValue, AppSection, AppStack } from '@nova/app';
import type { ClienteFicha } from '../data-access/clientes.models';
import { datosRed } from './cliente-ficha-datos';

/** Pestaña «Servicio y red»: la IP registrada, el router y el Wi-Fi. La IP se cambia aquí; el acceso lo gestiona PPPoE. */
@Component({
  selector: 'nv-cliente-tab-red',
  imports: [AppStack, AppSection, AppKeyValue, AppBadge, AppButton, AppSecretValue],
  providers: [provideIcons({ lucidePencil })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      <app-section title="Conexión">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Servicio en el router</span>
          <app-badge [tone]="cliente().servicioEstado ? 'success' : 'neutral'" [dot]="true">
            {{ cliente().servicioEstado ? 'Activo' : 'Sin acceso activo' }}
          </app-badge>
        </div>
        <app-key-value [items]="red()" />
        @if (puedeEditar()) {
          <div>
            <app-button variant="outline" leftIcon="lucidePencil" (click)="cambiarIp.emit()">Cambiar IP</app-button>
          </div>
        }
      </app-section>
      <app-section title="Wi-Fi del cliente">
        <div class="flex flex-col gap-0.5">
          <span class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Contraseña</span>
          <app-secret-value [value]="cliente().contrasenaWifi" />
        </div>
      </app-section>
    </app-stack>
  `,
})
export class ClienteTabRed {
  readonly cliente = input.required<ClienteFicha>();
  readonly puedeEditar = input(false);
  readonly cambiarIp = output<void>();

  protected readonly red = computed(() => datosRed(this.cliente()));
}
