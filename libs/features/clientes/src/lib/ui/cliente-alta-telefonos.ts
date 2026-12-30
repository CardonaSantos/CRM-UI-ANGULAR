import { ChangeDetectionStrategy, Component, computed, input, model, viewChild } from '@angular/core';
import { AppAlert } from '@nova/app';
import type { ContactoDatos } from '../data-access/clientes.models';
import { ClienteContactos, type ContactoItem } from './cliente-contactos';

/**
 * Los números de un cliente que aún no existe: se anotan aquí y viajan con el alta.
 * El primero queda como principal y recibe mensajes; los demás, solo si se encienden.
 */
@Component({
  selector: 'nv-cliente-alta-telefonos',
  imports: [AppAlert, ClienteContactos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3' },
  template: `
    @if (contactos().length && !principal()) {
      <app-alert tone="warning" title="Sin número principal">Marca uno con «Hacer principal»: es el que sale en facturas y listados.</app-alert>
    }
    <nv-cliente-contactos
      [local]="true"
      [contactos]="contactos()"
      [inicial]="inicial()"
      [agregar]="agregar"
      [editar]="editar"
      [quitar]="quitar"
      [hacerPrincipal]="hacerPrincipal"
    />
  `,
})
export class ClienteAltaTelefonos {
  readonly contactos = model.required<ContactoItem[]>();
  /** Para proponer el primer número como el del titular. */
  readonly titular = input('');

  private readonly lista = viewChild(ClienteContactos);

  pendiente(): boolean {
    return this.lista()?.pendiente() ?? false;
  }

  guardarPendiente(): Promise<boolean> {
    return this.lista()?.guardarPendiente() ?? Promise.resolve(true);
  }

  protected readonly principal = computed(() => this.contactos().some((c) => c.esPrincipal));
  protected readonly inicial = computed<ContactoDatos | null>(() =>
    this.contactos().length
      ? null
      : { nombre: this.titular(), telefono: '', relacion: 'TITULAR', whatsapp: true, nota: null },
  );

  protected readonly agregar = (datos: ContactoDatos): Promise<void> => {
    this.contactos.update((lista) => [
      ...lista,
      { ...datos, id: Math.max(0, ...lista.map((c) => c.id)) + 1, esPrincipal: lista.length === 0 },
    ]);
    return Promise.resolve();
  };

  protected readonly editar = (contacto: ContactoItem, datos: ContactoDatos): Promise<void> => {
    this.contactos.update((lista) => lista.map((c) => (c.id === contacto.id ? { ...c, ...datos } : c)));
    return Promise.resolve();
  };

  protected readonly quitar = (contacto: ContactoItem): Promise<void> => {
    this.contactos.update((lista) => lista.filter((c) => c.id !== contacto.id));
    return Promise.resolve();
  };

  /** Igual que en el servidor: el nuevo recibe mensajes y el anterior deja de recibirlos. */
  protected readonly hacerPrincipal = (contacto: ContactoItem): Promise<void> => {
    this.contactos.update((lista) =>
      lista
        .map((c) =>
          c.id === contacto.id ? { ...c, esPrincipal: true, whatsapp: true } : c.esPrincipal ? { ...c, esPrincipal: false, whatsapp: false } : c,
        )
        .sort((a, b) => Number(b.esPrincipal) - Number(a.esPrincipal)),
    );
    return Promise.resolve();
  };
}
