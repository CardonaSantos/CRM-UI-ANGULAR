import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideImage } from '@ng-icons/lucide';
import { AppEmptyState, AppGallery, type AppGalleryItem } from '@nova/app';
import { CATEGORIA_IMAGEN, type ClienteFicha } from '../data-access/clientes.models';

/**
 * Pestaña «Archivos»: las fotos del cliente en miniaturas; al pulsar una se ve grande.
 * Solo lectura: subir y quitar archivos del cliente llega con su propio apartado.
 */
@Component({
  selector: 'nv-cliente-tab-archivos',
  imports: [AppGallery, AppEmptyState],
  providers: [provideIcons({ lucideImage })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (items().length) {
      <div class="flex flex-col gap-3">
        <p class="text-muted-foreground text-sm">{{ items().length }} {{ items().length === 1 ? 'archivo' : 'archivos' }}</p>
        <app-gallery [items]="items()" />
      </div>
    } @else {
      <app-empty-state
        title="Sin archivos"
        description="Las fotos de la instalación y los documentos del cliente aparecerán aquí."
        icon="lucideImage"
        [bordered]="true"
      />
    }
  `,
})
export class ClienteTabArchivos {
  readonly cliente = input.required<ClienteFicha>();

  protected readonly items = computed<AppGalleryItem[]>(() =>
    this.cliente()
      .imagenes.filter((i) => !!i.cdnUrl)
      .map((i) => ({
        id: i.id,
        src: i.cdnUrl,
        title: i.titulo || i.etiqueta || `Archivo ${i.id}`,
        badge: CATEGORIA_IMAGEN[i.categoria] ?? i.categoria,
        caption: i.descripcion || undefined,
      })),
  );
}
