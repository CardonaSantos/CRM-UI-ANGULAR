import { ChangeDetectionStrategy, Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePencil, lucidePlus, lucideTrash2 } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppConfirm, AppEmptyState, AppIconButton, AppSwitch, confirmCreate, confirmSave } from '@nova/app';
import { type ContactoDatos, MAX_CONTACTOS, RELACION_CONTACTO } from '../data-access/clientes.models';
import { ContactoEditor } from './contacto-editor';

/** Un número de la lista: con `id` del servidor al editar, o uno local mientras el cliente aún no existe. */
export type ContactoItem = ContactoDatos & { id: number; esPrincipal?: boolean };

/**
 * Teléfonos y contactos del cliente. La lista solo se pinta: qué pasa al agregar, editar o quitar (anotar en
 * el alta, o llamar al servidor al editar) lo deciden las funciones que recibe. Con el cliente ya creado cada
 * cambio rápido se confirma, porque se guarda al momento; en el alta (`local`) no, y el principal se puede quitar.
 */
@Component({
  selector: 'nv-cliente-contactos',
  imports: [AppButton, AppIconButton, AppBadge, AppSwitch, AppEmptyState, ContactoEditor],
  providers: [provideIcons({ lucidePlus, lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3' },
  template: `
    @for (c of contactos(); track c.id) {
      @if (editando()?.id === c.id) {
        <nv-contacto-editor [contacto]="editando()" [guardar]="guardarContacto" (cerrado)="cerrar()" />
      } @else {
        <div class="flex flex-col gap-2 rounded-lg border p-3">
          <div class="flex flex-wrap items-center gap-3">
            <div class="flex min-w-0 flex-1 flex-col gap-0.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-medium">{{ c.nombre }}</span>
                @if (c.esPrincipal) {
                  <app-badge tone="info">Principal</app-badge>
                }
                <app-badge>{{ relacion[c.relacion] }}</app-badge>
              </div>
              <span class="text-muted-foreground text-sm tabular-nums">{{ c.telefono }}</span>
              @if (c.nota) {
                <span class="text-muted-foreground text-sm">{{ c.nota }}</span>
              }
            </div>
            <app-icon-button icon="lucidePencil" label="Editar contacto" (click)="abrir(c)" />
            @if (!c.esPrincipal || local()) {
              <app-icon-button icon="lucideTrash2" label="Quitar contacto" (click)="confirmarQuitar(c)" />
            }
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <app-switch #mensajes label="Recibe mensajes" [checked]="c.whatsapp" (checkedChange)="cambiarMensajes(c, $event, mensajes)" />
            @if (hacerPrincipal() && !c.esPrincipal) {
              <app-button variant="ghost" (click)="confirmarPrincipal(c)">Hacer principal</app-button>
            }
          </div>
        </div>
      }
    } @empty {
      @if (!local() && !agregando()) {
        <app-empty-state title="Sin más números" description="Suma a quien más se pueda llamar si el titular no contesta." />
      }
    }
    @if (nuevo()) {
      @if (!contactos().length && local()) {
        <p class="text-muted-foreground text-sm">El primer número queda como principal. Si no tiene teléfono, sigue al próximo paso.</p>
      }
      <nv-contacto-editor [inicial]="inicial()" [cancelable]="agregando()" [guardar]="guardarContacto" (cerrado)="cerrar()" />
    }
    <div class="flex items-center justify-between gap-2">
      <span class="text-muted-foreground text-sm">{{ adicionales() }} de {{ max }}</span>
      @if (!nuevo()) {
        <app-button variant="outline" leftIcon="lucidePlus" [disabled]="lleno()" (click)="abrir(null)">Agregar contacto</app-button>
      }
    </div>
  `,
})
export class ClienteContactos {
  private readonly confirm = inject(AppConfirm);

  readonly contactos = input.required<readonly ContactoItem[]>();
  readonly agregar = input.required<(datos: ContactoDatos) => Promise<void>>();
  readonly editar = input.required<(contacto: ContactoItem, datos: ContactoDatos) => Promise<void>>();
  readonly quitar = input.required<(contacto: ContactoItem) => Promise<void>>();
  readonly hacerPrincipal = input<((contacto: ContactoItem) => Promise<void>) | null>(null);
  /** El cliente aún no existe: la lista vive en la página. */
  readonly local = input(false);
  /** Lo que ya viene escrito en un contacto nuevo. */
  readonly inicial = input<ContactoDatos | null>(null);

  protected readonly max = MAX_CONTACTOS;
  protected readonly relacion = RELACION_CONTACTO;
  /** El principal no cuenta para el máximo. */
  protected readonly adicionales = computed(() => this.contactos().filter((c) => !c.esPrincipal).length);
  protected readonly lleno = computed(() => this.adicionales() >= MAX_CONTACTOS);
  protected readonly agregando = signal(false);
  protected readonly editando = signal<ContactoItem | null>(null);
  /** En el alta, sin ningún número el formulario ya está abierto. */
  protected readonly nuevo = computed(() => this.agregando() || (this.local() && !this.contactos().length));
  private readonly editor = viewChild(ContactoEditor);

  /** Hay un contacto escrito sin guardar. */
  pendiente(): boolean {
    return this.editor()?.pendiente() ?? false;
  }

  /** Guarda lo que haya a medias; `false` si no se pudo. */
  guardarPendiente(): Promise<boolean> {
    const editor = this.editor();
    return editor?.pendiente() ? editor.enviar() : Promise.resolve(true);
  }

  /** Un solo formulario abierto a la vez. */
  protected abrir(contacto: ContactoItem | null): void {
    this.editando.set(contacto);
    this.agregando.set(!contacto);
  }

  protected cerrar(): void {
    this.editando.set(null);
    this.agregando.set(false);
  }

  /** Con el cliente ya creado se confirma, porque se guarda al momento. */
  protected readonly guardarContacto = async (datos: ContactoDatos): Promise<boolean> => {
    const contacto = this.editando();
    if (!this.local()) {
      const ok = await (contacto
        ? confirmSave(this.confirm, `del contacto «${datos.nombre}»`, { description: 'Se actualizará en la ficha del cliente.' })
        : confirmCreate(this.confirm, `el contacto «${datos.nombre}»`, { confirmLabel: 'Agregar número' }));
      if (!ok) return false;
    }
    await (contacto ? this.editar()(contacto, datos) : this.agregar()(datos));
    return true;
  };

  /** Si no se confirma o el servidor lo rechaza, el interruptor vuelve a como estaba. */
  protected async cambiarMensajes(contacto: ContactoItem, recibe: boolean, interruptor: AppSwitch): Promise<void> {
    if (recibe === contacto.whatsapp) return;
    if (!this.local()) {
      const esElUltimo = !recibe && !this.contactos().some((c) => c.id !== contacto.id && c.whatsapp);
      const ok = await this.confirm.ask({
        title: recibe ? `¿Enviar mensajes al ${contacto.telefono}?` : `¿Dejar de enviar mensajes al ${contacto.telefono}?`,
        description: recibe
          ? 'Recibirá los avisos de cobro y las campañas.'
          : esElUltimo
            ? 'Ningún número quedará recibiendo avisos. El corte por mora puede aplicarse igual.'
            : 'Ya no recibirá avisos de cobro ni campañas.',
        confirmLabel: recibe ? 'Activar mensajes' : 'Desactivar mensajes',
      });
      if (!ok) return interruptor.checked.set(contacto.whatsapp);
    }
    const { nombre, telefono, relacion, nota } = contacto;
    await this.editar()(contacto, { nombre, telefono, relacion, nota, whatsapp: recibe }).catch(() =>
      interruptor.checked.set(contacto.whatsapp), // El toast con el motivo ya salió.
    );
  }

  protected async confirmarPrincipal(contacto: ContactoItem): Promise<void> {
    const ok =
      this.local() ||
      (await this.confirm.ask({
        title: `¿Hacer principal el ${contacto.telefono}?`,
        description: 'Saldrá en facturas y listados y recibirá los mensajes. El principal actual deja de recibirlos.',
        confirmLabel: 'Hacer principal',
      }));
    if (ok) await this.hacerPrincipal()?.(contacto).catch(() => undefined); // El toast con el motivo ya salió.
  }

  protected async confirmarQuitar(contacto: ContactoItem): Promise<void> {
    const ok = await this.confirm.ask({
      title: `¿Quitar a ${contacto.nombre}?`,
      description: 'Deja de aparecer entre los contactos del cliente.',
      confirmLabel: 'Quitar contacto',
      tone: 'danger',
    });
    if (ok) await this.quitar()(contacto).catch(() => undefined); // El toast con el motivo ya salió.
  }
}
