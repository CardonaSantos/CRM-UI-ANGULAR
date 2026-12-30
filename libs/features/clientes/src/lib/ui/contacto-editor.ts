import { ChangeDetectionStrategy, Component, effect, input, output, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, required, submit, validate } from '@angular/forms/signals';
import { AppButton, AppCheckbox, AppField, AppInput, AppSelect, AppTextarea, serverFieldErrors } from '@nova/app';
import { type ContactoDatos, RELACION_CONTACTO, RELACIONES_CONTACTO } from '../data-access/clientes.models';

const VACIO: ContactoDatos = { nombre: '', telefono: '', relacion: 'FAMILIAR', whatsapp: false, nota: null };
const OPCIONES = RELACIONES_CONTACTO.map((value) => ({ value, label: RELACION_CONTACTO[value] }));
const TELEFONO = /^\+?[\d\s\-()]+$/;

interface ContactoValue {
  nombre: string;
  telefono: string;
  relacion: ContactoDatos['relacion'];
  whatsapp: boolean;
  nota: string;
}

const aValue = (c: ContactoDatos | null): ContactoValue => ({ ...(c ?? VACIO), nota: c?.nota ?? '' });

/**
 * Alta o edición de un contacto, dentro de la misma sección. No es un `<form>`: en el alta del cliente ya
 * está dentro del formulario de la página. Qué hace al guardar lo decide quien lo abre (`guardar`), que
 * devuelve `false` si no llegó a guardarse.
 */
@Component({
  selector: 'nv-contacto-editor',
  imports: [AppButton, AppField, AppInput, AppSelect, AppCheckbox, AppTextarea, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container flex flex-col gap-3 rounded-lg border p-3', '(keydown.enter)': 'alPulsarEnter($event)' },
  template: `
    <p class="text-sm font-semibold">{{ contacto() ? 'Editar contacto' : 'Nuevo contacto' }}</p>
    <div class="grid grid-cols-1 gap-3 @lg:grid-cols-2">
      <app-field label="Teléfono" for="contacto-telefono" [field]="f.telefono">
        <app-input inputId="contacto-telefono" type="tel" [formField]="f.telefono" />
      </app-field>
      <app-field label="Nombre" for="contacto-nombre" [field]="f.nombre">
        <app-input inputId="contacto-nombre" [formField]="f.nombre" />
      </app-field>
      <app-field label="Quién es" for="contacto-relacion" [field]="f.relacion">
        <app-select inputId="contacto-relacion" [options]="relaciones" [formField]="f.relacion" />
      </app-field>
      <app-field label="Nota" for="contacto-nota" hint="Opcional. Ej.: «llamar en la tarde»" [field]="f.nota">
        <app-textarea inputId="contacto-nota" [rows]="1" [formField]="f.nota" />
      </app-field>
    </div>
    <app-checkbox label="Recibe mensajes" [formField]="f.whatsapp" />
    <div class="flex flex-wrap justify-end gap-2">
      @if (cancelable()) {
        <app-button variant="outline" [disabled]="guardando()" (click)="cerrado.emit()">Cancelar</app-button>
      }
      <app-button variant="secondary" [loading]="guardando()" (click)="enviar()">
        {{ contacto() ? 'Guardar contacto' : 'Agregar número' }}
      </app-button>
    </div>
  `,
})
export class ContactoEditor {
  /** El contacto que se edita; `null` para uno nuevo. */
  readonly contacto = input<ContactoDatos | null>(null);
  /** Lo que ya viene escrito en uno nuevo. */
  readonly inicial = input<ContactoDatos | null>(null);
  readonly cancelable = input(true);
  readonly guardar = input.required<(datos: ContactoDatos) => Promise<boolean>>();
  /** Guardado o cancelado. */
  readonly cerrado = output<void>();

  protected readonly relaciones = OPCIONES;
  protected readonly guardando = signal(false);
  private readonly model = signal<ContactoValue>(aValue(null));
  protected readonly f = form(this.model, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    validate(p.nombre, ({ value }) => (value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null));
    maxLength(p.nombre, 120, { message: 'Máximo 120 caracteres' });
    required(p.telefono, { message: 'El teléfono es obligatorio' });
    validate(p.telefono, ({ value }) => {
      const texto = value().trim();
      if (!texto) return null;
      const digitos = texto.replace(/\D/g, '').length;
      return !TELEFONO.test(texto) || digitos < 7 || texto.length > 20
        ? { kind: 'telefono', message: 'De 7 a 20 caracteres: números, espacios, guiones o + al inicio' }
        : null;
    });
    maxLength(p.nota, 200, { message: 'Máximo 200 caracteres' });
  });

  constructor() {
    // Lo propuesto puede cambiar (el nombre del cliente), pero nunca pisa lo ya escrito.
    effect(() => {
      const base = this.contacto() ?? this.inicial();
      untracked(() => {
        if (!this.f().dirty()) this.f().reset(aValue(base));
      });
    });
  }

  /** Hay algo escrito sin guardar. */
  pendiente(): boolean {
    return this.f().dirty();
  }

  /** `true` si quedó guardado. */
  async enviar(): Promise<boolean> {
    // Sin cambios no se pregunta ni se envía.
    if (this.contacto() && !this.f().dirty()) {
      this.cerrado.emit();
      return true;
    }
    let guardado = false;
    await submit(this.f, async () => {
      const v = this.model();
      this.guardando.set(true);
      try {
        guardado = await this.guardar()({
          nombre: v.nombre.trim(),
          telefono: v.telefono.trim(),
          relacion: v.relacion,
          whatsapp: v.whatsapp,
          nota: v.nota.trim() || null,
        });
      } catch (error) {
        return serverFieldErrors(this.f, error);
      } finally {
        this.guardando.set(false);
      }
      return undefined;
    });
    if (guardado) {
      this.f().reset(aValue(null));
      this.cerrado.emit();
    }
    return guardado;
  }

  /** Solo en las casillas de texto: en la nota y en los botones, `Enter` hace lo suyo. */
  protected alPulsarEnter(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    void this.enviar();
  }
}
