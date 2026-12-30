import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppAlert, AppButton, AppKeyValue, type AppKeyValueItem, formatDate } from '@nova/app';
import {
  injectDepartamentos,
  injectMunicipios,
  injectPlanesOpciones,
  injectSectoresOpciones,
  injectServiciosOpciones,
  injectUsuariosOpciones,
  injectZonasOpciones,
} from '@nova/core/catalogs';
import { ESTADO_CLIENTE, RELACION_CONTACTO } from '../data-access/clientes.models';
import type { ContactoItem } from './cliente-contactos';
import type { ClienteFormValue } from './cliente-form';

const nombreDe = (lista: readonly { id: number; nombre: string }[] | undefined, id: number | null) =>
  lista?.find((x) => x.id === id)?.nombre;

/** Lo que se va a crear, por paso, con un atajo para corregirlo. */
@Component({
  selector: 'nv-cliente-alta-resumen',
  imports: [AppAlert, AppButton, AppKeyValue],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-5' },
  template: `
    <app-alert tone="info" title="Se genera su primera factura">
      Al crear el cliente se emite la primera factura del plan elegido y su cobranza queda calculada desde ese momento.
    </app-alert>
    @if (!principal()) {
      <app-alert tone="warning" title="Sin número principal">No recibirá avisos por mensaje salvo que enciendas otro número.</app-alert>
    }
    @for (bloque of bloques(); track bloque.paso) {
      <div class="flex flex-col gap-2 border-t pt-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-heading text-sm font-semibold">{{ bloque.titulo }}</h3>
          <app-button variant="ghost" size="sm" [ariaLabel]="'Cambiar ' + bloque.titulo" (click)="corregir.emit(bloque.paso)">Cambiar</app-button>
        </div>
        <app-key-value [columns]="3" [items]="bloque.items" />
      </div>
    }
  `,
})
export class ClienteAltaResumen {
  readonly v = input.required<ClienteFormValue>();
  readonly contactos = input.required<readonly ContactoItem[]>();
  readonly archivos = input(0);
  /** Número de paso al que hay que volver. */
  readonly corregir = output<number>();

  private readonly departamentos = injectDepartamentos();
  private readonly municipios = injectMunicipios(() => this.v().departamentoId);
  private readonly sectores = injectSectoresOpciones(() => this.v().municipioId);
  private readonly planes = injectPlanesOpciones();
  private readonly zonas = injectZonasOpciones();
  private readonly servicios = injectServiciosOpciones();
  private readonly usuarios = injectUsuariosOpciones();

  protected readonly principal = computed(() => this.contactos().some((c) => c.esPrincipal));

  protected readonly bloques = computed<{ paso: number; titulo: string; items: AppKeyValueItem[] }[]>(() => {
    const v = this.v();
    const servicios = v.servicesIds.map((id) => nombreDe(this.servicios.data(), id) ?? id).join(', ');
    return [
      {
        paso: 0,
        titulo: 'Datos',
        items: [
          { label: 'Nombre', value: `${v.nombre} ${v.apellidos}`.trim() },
          { label: 'DPI', value: v.dpi },
          { label: 'Observaciones', value: v.observaciones, wide: true },
        ],
      },
      { paso: 1, titulo: 'Teléfonos', items: this.telefonos() },
      {
        paso: 2,
        titulo: 'Ubicación',
        items: [
          { label: 'Departamento', value: nombreDe(this.departamentos.data(), v.departamentoId) },
          { label: 'Municipio', value: nombreDe(this.municipios.data(), v.municipioId) },
          { label: 'Sector', value: nombreDe(this.sectores.data(), v.sectorId) },
          { label: 'Dirección', value: v.direccion },
          { label: 'Coordenadas', value: v.coordenadas },
        ],
      },
      {
        paso: 3,
        titulo: 'Servicio',
        items: [
          { label: 'Plan', value: nombreDe(this.planes.data(), v.servicioWifiId) },
          { label: 'Zona de facturación', value: nombreDe(this.zonas.data(), v.zonaFacturacionId) },
          { label: 'Servicios adicionales', value: servicios },
          { label: 'Estado', value: ESTADO_CLIENTE[v.estado].label },
          { label: 'Fecha de instalación', value: v.fechaInstalacion ? formatDate(v.fechaInstalacion) : null },
          { label: 'IP', value: v.ip },
          { label: 'Asesor', value: nombreDe(this.usuarios.data(), v.asesorId) },
          { label: 'Red Wi-Fi', value: v.ssidRouter },
          { label: 'Avisos automáticos', value: v.enviarRecordatorio ? 'Sí' : 'Solo el de mora' },
        ],
      },
      { paso: 4, titulo: 'Archivos', items: [{ label: 'Fotos por subir', value: this.archivos() }] },
    ];
  });

  private telefonos(): AppKeyValueItem[] {
    if (!this.contactos().length) return [{ label: 'Números', value: null }];
    return this.contactos().map((c, i) => ({
      label: `${i + 1}. ${c.nombre} · ${c.esPrincipal ? 'Principal' : RELACION_CONTACTO[c.relacion]}`,
      value: `${c.telefono} · ${c.whatsapp ? 'recibe mensajes' : 'sin mensajes'}`,
    }));
  }
}
