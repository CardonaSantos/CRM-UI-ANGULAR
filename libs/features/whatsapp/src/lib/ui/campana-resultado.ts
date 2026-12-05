import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { AppAlert, AppButton, formatNumber } from '@nova/app';
import type { Campania } from '../data-access/campanas.models';

/** Lo que el servidor registró; el envío sigue en segundo plano. */
@Component({
  selector: 'nv-campana-resultado',
  imports: [AppAlert, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @let c = campania();
    <app-alert tone="success" [title]="'Campaña #' + c.id + ' en marcha'">
      {{ numero(c.totales.total) }} destinos registrados con «{{
        c.plantilla
      }}».
      @if (c.totales.omitidos) {
        {{ numero(c.totales.omitidos) }} se omiten (sin teléfono válido, número
        repetido o WhatsApp desactivado).
      }
      El envío sigue en segundo plano aunque cierres esta página.
      <app-button
        appAlertActions
        variant="outline"
        size="sm"
        (click)="otra.emit()"
        >Preparar otra</app-button
      >
    </app-alert>
  `,
})
export class CampanaResultado {
  readonly campania = input.required<Campania>();
  readonly otra = output<void>();

  protected readonly numero = formatNumber;
}
