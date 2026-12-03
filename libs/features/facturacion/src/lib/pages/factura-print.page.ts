import { ChangeDetectionStrategy, Component, computed, input, numberAttribute } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePrinter } from '@ng-icons/lucide';
import { AppDataReady, AppDataState, AppPage, type AppPageAction, AppPageTabs, AppSegmented, injectUrlTab } from '@nova/app';
import { injectFacturaImpresion } from '../data-access/facturacion.queries';
import { FacturaHoja } from '../ui/factura-hoja';
import { FacturaTicket } from '../ui/factura-ticket';

const FORMATOS = ['a4', 'ticket'] as const;
type Formato = (typeof FORMATOS)[number];

/** La factura en papel: se imprime o se guarda como PDF desde el propio navegador. */
@Component({
  selector: 'nv-factura-print-page',
  imports: [AppPage, AppPageTabs, AppSegmented, AppDataState, AppDataReady, FacturaHoja, FacturaTicket],
  providers: [provideIcons({ lucidePrinter })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="'/facturas/' + id()" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-segmented appPageTabs ariaLabel="Formato" [options]="opciones" [value]="formato.value()" (valueChange)="cambiar($event)" />
      <app-data-state [query]="factura" loadingShape="block" [loadingLines]="8">
        <ng-template appDataReady let-datos>
          @if (formato.value() === 'ticket') {
            <nv-factura-ticket [factura]="datos" />
          } @else {
            <nv-factura-hoja [factura]="datos" />
          }
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class FacturaPrintPage {
  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly factura = injectFacturaImpresion(() => this.id());
  protected readonly formato = injectUrlTab(FORMATOS, 'formato');
  protected readonly opciones: { value: Formato; label: string }[] = [
    { value: 'a4', label: 'Hoja A4' },
    { value: 'ticket', label: 'Ticket 80 mm' },
  ];
  protected readonly titulo = computed(() => `Imprimir factura #${this.id()}`);
  protected readonly migas = computed(() => [
    { label: 'Facturas', link: '/facturas' },
    { label: `#${this.id()}`, link: `/facturas/${this.id()}` },
    { label: 'Imprimir' },
  ]);
  protected readonly acciones = computed<readonly AppPageAction[]>(() => [
    { label: 'Imprimir', icon: 'lucidePrinter', primary: true, disabled: !this.factura.data(), run: () => window.print() },
  ]);

  protected cambiar(formato: Formato): void {
    this.formato.set(formato);
  }
}
