import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideDownload } from '@ng-icons/lucide';
import { AppButton } from '@nova/app';

/** Descargar el Excel con lo elegido, o empezar de nuevo. */
@Component({
  selector: 'nv-reporte-pie',
  imports: [AppButton],
  providers: [provideIcons({ lucideDownload })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-wrap items-center gap-2 pt-2' },
  template: `
    <app-button leftIcon="lucideDownload" [loading]="loading()" (click)="descargar.emit()">Descargar Excel</app-button>
    <app-button variant="outline" (click)="limpiar.emit()">Limpiar</app-button>
  `,
})
export class ReportePie {
  readonly loading = input(false);
  readonly descargar = output<void>();
  readonly limpiar = output<void>();
}
