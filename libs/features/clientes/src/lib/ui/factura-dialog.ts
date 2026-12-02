import { ChangeDetectionStrategy, Component, effect, input, model, signal, untracked } from '@angular/core';
import { FormField, form, max, min, required, submit, validate } from '@angular/forms/signals';
import { AppAlert, AppDialog, AppField, AppFormActions, AppNumberInput, AppSelect, serverFieldErrors } from '@nova/app';

export interface FacturaDatos {
  anio: number;
  mes: number;
  /** Último mes del rango; `0` es «solo ese mes». */
  mesFin: number;
}

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DESDE = MESES.map((label, i) => ({ value: i + 1, label }));
const HASTA = [{ value: 0, label: 'Solo ese mes' }, ...DESDE];

export const facturaInicial = (hoy = new Date()): FacturaDatos => ({ anio: hoy.getFullYear(), mes: hoy.getMonth() + 1, mesFin: 0 });

/** Un mes, o un rango de meses de un mismo año. */
@Component({
  selector: 'nv-factura-dialog',
  imports: [AppDialog, AppAlert, AppField, AppSelect, AppNumberInput, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog title="Generar factura" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-alert tone="info">Crea la factura del plan actual del cliente. Si ya existe la de ese mes, el servidor lo avisa.</app-alert>
        <app-field label="Año" for="factura-anio" [field]="f.anio">
          <app-number-input inputId="factura-anio" [formField]="f.anio" />
        </app-field>
        <app-field label="Desde el mes" for="factura-mes" [field]="f.mes">
          <app-select inputId="factura-mes" [options]="desde" [formField]="f.mes" />
        </app-field>
        <app-field label="Hasta el mes" for="factura-mes-fin" hint="Para generar varios meses seguidos" [field]="f.mesFin">
          <app-select inputId="factura-mes-fin" [options]="hasta" [formField]="f.mesFin" />
        </app-field>
        <app-form-actions submitLabel="Generar factura" [loading]="guardando()" (cancelled)="dialog.requestClose()" />
      </form>
    </app-dialog>
  `,
})
export class FacturaDialog {
  readonly open = model(false);
  readonly generar = input.required<(datos: FacturaDatos) => Promise<void>>();

  protected readonly desde = DESDE;
  protected readonly hasta = HASTA;
  protected readonly guardando = signal(false);
  private readonly model = signal<FacturaDatos>(facturaInicial());
  protected readonly f = form(this.model, (p) => {
    required(p.anio, { message: 'El año es obligatorio' });
    min(p.anio, 2000, { message: 'Desde el 2000' });
    max(p.anio, 2100, { message: 'Hasta el 2100' });
    validate(p.mesFin, ({ value, valueOf }) =>
      value() !== 0 && value() < valueOf(p.mes) ? { kind: 'rango', message: 'No puede ser antes del mes de inicio' } : null,
    );
  });

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.f().reset(facturaInicial()));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      this.guardando.set(true);
      try {
        await this.generar()(this.model());
      } catch (error) {
        return serverFieldErrors(this.f, error);
      } finally {
        this.guardando.set(false);
      }
      this.open.set(false);
      return undefined;
    });
  }
}
