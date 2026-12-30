import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { AppField, AppFileUpload, AppInput, AppSelect } from '@nova/app';

export interface FilaArchivo {
  file: File;
  titulo: string;
  descripcion: string;
}

/** Categorías que tiene sentido elegir a mano; las demás las pone el sistema (instalación, soporte…). */
const CATEGORIAS = [
  { value: 'CLIENTE_GENERAL', label: 'General' },
  { value: 'CLIENTE_CONTRATO', label: 'Contrato' },
  { value: 'OTRO', label: 'Otro' },
];
export const CATEGORIA_INICIAL = 'CLIENTE_GENERAL';
const MAX_ARCHIVOS = 10;

/** Elegir fotos del cliente: una categoría para todas; cada una con su título (propuesto «Imagen N») y descripción. */
@Component({
  selector: 'nv-cliente-archivos-campos',
  imports: [AppField, AppFileUpload, AppSelect, AppInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
  template: `
    <app-file-upload
      [multiple]="true"
      accept="image/jpeg,image/png,image/webp"
      [maxSizeMb]="8"
      [maxFiles]="maximo"
      label="Arrastra las fotos o haz clic para elegirlas"
      [value]="archivos()"
      (valueChange)="elegidos($event)"
    />
    <p class="text-muted-foreground text-xs">Fotos JPG, PNG o WebP, hasta 8 MB cada una y {{ maximo }} por envío.</p>
    <app-field label="Categoría" for="cli-arch-categoria">
      <app-select inputId="cli-arch-categoria" [options]="categorias" [value]="categoria()" (valueChange)="categoria.set($event ?? inicial)" />
    </app-field>
    @for (fila of filas(); track fila.file; let i = $index) {
      <div class="flex flex-col gap-2 rounded-lg border p-3">
        <p class="text-muted-foreground text-xs wrap-break-word">{{ fila.file.name }}</p>
        <app-field label="Título" [for]="'cli-arch-tit-' + i">
          <app-input [inputId]="'cli-arch-tit-' + i" [value]="fila.titulo" (valueChange)="cambiar(i, { titulo: $event })" />
        </app-field>
        <app-field label="Descripción (opcional)" [for]="'cli-arch-desc-' + i">
          <app-input [inputId]="'cli-arch-desc-' + i" [value]="fila.descripcion" (valueChange)="cambiar(i, { descripcion: $event })" />
        </app-field>
      </div>
    }
  `,
})
export class ClienteArchivosCampos {
  readonly filas = model.required<FilaArchivo[]>();
  readonly categoria = model.required<string>();
  /** Cuántas fotos tiene ya el cliente: el título propuesto sigue esa cuenta. */
  readonly actuales = input(0);

  protected readonly categorias = CATEGORIAS;
  protected readonly inicial = CATEGORIA_INICIAL;
  protected readonly maximo = MAX_ARCHIVOS;
  protected readonly archivos = computed(() => this.filas().map((f) => f.file));

  protected elegidos(files: readonly File[] | null): void {
    const previas = this.filas();
    this.filas.set(
      (files ?? []).map(
        (file, i) => previas.find((f) => f.file === file) ?? { file, titulo: `Imagen ${this.actuales() + i + 1}`, descripcion: '' },
      ),
    );
  }

  protected cambiar(indice: number, cambio: Partial<Pick<FilaArchivo, 'titulo' | 'descripcion'>>): void {
    this.filas.update((filas) => filas.map((f, i) => (i === indice ? { ...f, ...cambio } : f)));
  }
}
