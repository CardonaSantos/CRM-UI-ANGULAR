import { ChangeDetectionStrategy, Component, effect, input, model, signal, untracked } from '@angular/core';
import { FormField, type SchemaPath, form, maxLength, required, submit, validate } from '@angular/forms/signals';
import { AppAlert, AppDialog, AppField, AppFormActions, AppInput, serverFieldErrors } from '@nova/app';
import type { ClienteFicha } from '../data-access/clientes.models';

export interface IpDatos {
  direccionIp: string;
  gateway: string;
  mascara: string;
}

const IPV4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const aValue = (ip: ClienteFicha['IP']): IpDatos => ({
  direccionIp: ip?.direccion ?? '',
  gateway: ip?.gateway ?? '',
  mascara: ip?.mascara ?? '',
});

function ipRules(path: SchemaPath<string>, etiqueta: string): void {
  required(path, { message: `${etiqueta} es obligatoria` });
  maxLength(path, 64, { message: 'Máximo 64 caracteres' });
  validate(path, ({ value }) => {
    const texto = value().trim();
    return texto && !IPV4.test(texto) ? { kind: 'ip', message: 'Escribe una dirección como 192.168.1.10' } : null;
  });
}

/**
 * Cambia la IP registrada del cliente. Solo se guarda en el CRM: no configura el router
 * (lo gestiona la cuenta PPPoE). El botón del diálogo es la confirmación.
 */
@Component({
  selector: 'nv-ip-dialog',
  imports: [AppDialog, AppAlert, AppField, AppInput, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog title="Cambiar IP" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-alert tone="info">Solo cambia la IP registrada en el CRM. No configura el router: el acceso lo gestiona la cuenta PPPoE.</app-alert>
        <app-field label="IP" for="ip-direccion" [field]="f.direccionIp">
          <app-input inputId="ip-direccion" [formField]="f.direccionIp" />
        </app-field>
        <app-field label="Puerta de enlace" for="ip-gateway" [field]="f.gateway">
          <app-input inputId="ip-gateway" [formField]="f.gateway" />
        </app-field>
        <app-field label="Máscara" for="ip-mascara" [field]="f.mascara">
          <app-input inputId="ip-mascara" [formField]="f.mascara" />
        </app-field>
        <app-form-actions submitLabel="Guardar IP" [loading]="guardando()" (cancelled)="dialog.requestClose()" />
      </form>
    </app-dialog>
  `,
})
export class IpDialog {
  readonly open = model(false);
  readonly ip = input<ClienteFicha['IP']>(null);
  readonly guardar = input.required<(datos: IpDatos) => Promise<void>>();

  protected readonly guardando = signal(false);
  private readonly model = signal<IpDatos>(aValue(null));
  protected readonly f = form(this.model, (p) => {
    ipRules(p.direccionIp, 'La IP');
    ipRules(p.gateway, 'La puerta de enlace');
    ipRules(p.mascara, 'La máscara');
  });

  constructor() {
    effect(() => {
      const abierto = this.open();
      const ip = this.ip();
      if (abierto) untracked(() => this.f().reset(aValue(ip)));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const v = this.model();
      this.guardando.set(true);
      try {
        await this.guardar()({ direccionIp: v.direccionIp.trim(), gateway: v.gateway.trim(), mascara: v.mascara.trim() });
      } catch (error) {
        return serverFieldErrors(this.f, error);
      } finally {
        this.guardando.set(false);
      }
      this.f().reset(aValue(null));
      this.open.set(false);
      return undefined;
    });
  }
}
