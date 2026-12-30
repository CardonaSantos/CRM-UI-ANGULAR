import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppBadge, AppKeyValue, AppSection, AppStack } from '@nova/app';
import { TelefonosCliente } from '@nova/core/clientes';
import type { ClienteFicha } from '../data-access/clientes.models';
import { datosPersonales, datosServicio, datosZona } from './cliente-ficha-datos';
import { ClienteUbicacion } from './cliente-ubicacion';

/** Pestaña «Resumen»: todo lo que se sabe del cliente, por secciones y de solo lectura. */
@Component({
  selector: 'nv-cliente-tab-resumen',
  imports: [AppStack, AppSection, AppKeyValue, AppBadge, TelefonosCliente, ClienteUbicacion],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      <app-section title="Datos personales"><app-key-value [items]="personales()" /></app-section>
      <nv-cliente-ubicacion [cliente]="cliente()" />
      <app-section title="Servicio y facturación">
        <app-key-value [items]="servicio()" />
        <app-key-value [items]="zona()" />
        @if (cliente().clienteServicio.length) {
          <div class="flex flex-col gap-2">
            <span class="text-muted-foreground text-xs font-medium tracking-wide uppercase">Servicios adicionales</span>
            <div class="flex flex-wrap gap-2">
              @for (s of cliente().clienteServicio; track s.id) {
                <app-badge>{{ s.servicio.nombre }}</app-badge>
              }
            </div>
          </div>
        }
      </app-section>
      <app-section title="Teléfonos">
        <app-telefonos-cliente [telefonos]="telefonos()" [mensajes]="true" />
      </app-section>
    </app-stack>
  `,
})
export class ClienteTabResumen {
  readonly cliente = input.required<ClienteFicha>();

  protected readonly telefonos = computed(() => {
    const { telefonos, contactos } = this.cliente();
    return telefonos.map((t) => ({ ...t, nota: contactos.find((c) => c.telefono === t.telefono)?.nota }));
  });
  protected readonly personales = computed(() => datosPersonales(this.cliente()));
  protected readonly servicio = computed(() => datosServicio(this.cliente()));
  protected readonly zona = computed(() => datosZona(this.cliente()));
}
