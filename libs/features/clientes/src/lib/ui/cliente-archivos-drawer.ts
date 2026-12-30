import { ChangeDetectionStrategy, Component, effect, inject, input, model, signal, untracked } from '@angular/core';
import { AppButton, AppConfirm, AppDrawer, AppToast } from '@nova/app';
import { injectSubirArchivosCliente } from '../data-access/clientes.queries';
import { CATEGORIA_INICIAL, ClienteArchivosCampos, type FilaArchivo } from './cliente-archivos-campos';

/** Subir fotos al cliente: una categoría para todo el envío; cada foto lleva un título (propuesto «Imagen N») y una descripción opcional. */
@Component({
  selector: 'nv-cliente-archivos-drawer',
  imports: [AppDrawer, AppButton, ClienteArchivosCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Subir archivos" side="right" size="form" [padded]="true" [unsaved]="filas().length > 0" [(open)]="open">
      <div class="flex flex-col gap-4">
        <nv-cliente-archivos-campos [(filas)]="filas" [(categoria)]="categoria" [actuales]="actuales()" />
        <div class="flex justify-end gap-2">
          <app-button variant="outline" (click)="drawer.requestClose()">Cancelar</app-button>
          <app-button [loading]="subir.isPending()" [disabled]="!filas().length" (click)="enviar()">
            Subir {{ filas().length || '' }} {{ filas().length === 1 ? 'archivo' : 'archivos' }}
          </app-button>
        </div>
      </div>
    </app-drawer>
  `,
})
export class ClienteArchivosDrawer {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);

  readonly clienteId = input.required<number>();
  /** Cuántas fotos tiene ya el cliente: el título propuesto sigue esa cuenta. */
  readonly actuales = input(0);
  readonly open = model(false);

  protected readonly subir = injectSubirArchivosCliente();
  protected readonly categoria = signal(CATEGORIA_INICIAL);
  protected readonly filas = signal<FilaArchivo[]>([]);

  constructor() {
    // Cada apertura empieza vacía.
    effect(() => {
      if (this.open()) {
        untracked(() => {
          this.filas.set([]);
          this.categoria.set(CATEGORIA_INICIAL);
        });
      }
    });
  }

  protected async enviar(): Promise<void> {
    const filas = this.filas();
    const ok = await this.confirm.ask({
      title: `¿Subir ${filas.length} ${filas.length === 1 ? 'archivo' : 'archivos'} al cliente?`,
      description: 'Quedan guardados en la ficha del cliente.',
      confirmLabel: 'Subir archivos',
    });
    if (!ok) return;
    try {
      await this.subir.mutateAsync({
        id: this.clienteId(),
        categoria: this.categoria(),
        archivos: filas.map((f) => ({ file: f.file, titulo: f.titulo.trim(), descripcion: f.descripcion.trim() })),
      });
    } catch {
      return; // el aviso ya salió solo; el formulario queda como estaba
    }
    this.toast.success(filas.length === 1 ? 'Archivo subido' : 'Archivos subidos');
    this.filas.set([]);
    this.open.set(false);
  }
}
