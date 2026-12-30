import { TestBed } from '@angular/core/testing';
import type { TelefonoCliente } from './telefono-cliente.models';
import { TelefonosCliente } from './telefonos-cliente';

const TELEFONOS: TelefonoCliente[] = [
  { nombre: 'Titular', telefono: '55551234', relacion: 'TITULAR', esPrincipal: true, whatsapp: true },
  { nombre: 'Ana', telefono: '44441234', relacion: 'FAMILIAR', esPrincipal: false, whatsapp: false },
];

async function pintar(telefonos: TelefonoCliente[], compacto = false) {
  const fixture = TestBed.createComponent(TelefonosCliente);
  fixture.componentRef.setInput('telefonos', telefonos);
  fixture.componentRef.setInput('compacto', compacto);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('TelefonosCliente', () => {
  it('lista cada número con de quién es, sin repetir «Titular»', async () => {
    const { el } = await pintar(TELEFONOS);

    expect(el.querySelectorAll('li')).toHaveLength(2);
    expect(el.textContent).toContain('Principal');
    expect(el.textContent).toContain('Ana · Familiar');
    expect(el.textContent).not.toContain('Titular · Titular');
  });

  it('en una lista muestra el primero y deja abrir los demás', async () => {
    const { fixture, el } = await pintar(TELEFONOS, true);
    expect(el.querySelectorAll('li')).toHaveLength(1);

    const mas = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Más números (1)'));
    mas?.click();
    await fixture.whenStable();

    expect(el.querySelectorAll('li')).toHaveLength(2);
  });

  it('avisa cuando no hay ninguno', async () => {
    const { el } = await pintar([]);

    expect(el.textContent).toContain('Sin teléfono');
  });
});
