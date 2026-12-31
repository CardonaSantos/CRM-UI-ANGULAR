import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { KIT_ICONS } from '../icons';
import { AppDialog } from './app-dialog';
import { AppDrawer } from './app-drawer';

const esperar = () => new Promise((resolve) => setTimeout(resolve, 100));

const confirmaciones = () => document.querySelectorAll('[role="alertdialog"]').length;

/** Un clic real en el fondo: llega como "clic fuera" y como "clic en el fondo". */
const clicEnElFondo = async () => {
  const fondo = document.querySelector('.cdk-overlay-backdrop') as HTMLElement;
  fondo.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  fondo.click();
  await esperar();
};

const responder = async (texto: string) => {
  const botones = [...document.querySelectorAll<HTMLButtonElement>('[role="alertdialog"] button')];
  botones.find((boton) => boton.textContent?.trim() === texto)?.click();
  await esperar();
};

@Component({
  imports: [AppDrawer],
  template: `<app-drawer title="Nuevo ticket" [unsaved]="true" [(open)]="abierto"><p>Contenido</p></app-drawer>`,
})
class ConDrawer {
  readonly abierto = signal(true);
}

@Component({
  imports: [AppDialog],
  template: `<app-dialog title="Editar" [unsaved]="true" [(open)]="abierto"><p>Contenido</p></app-dialog>`,
})
class ConDialogo {
  readonly abierto = signal(true);
}

describe('cerrar un formulario con cambios', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] }));
  afterEach(() => (document.body.innerHTML = ''));

  it.each([
    ['app-drawer', ConDrawer],
    ['app-dialog', ConDialogo],
  ])('%s: un clic en el fondo pregunta una sola vez y no cierra', async (_, componente) => {
    const fixture = TestBed.createComponent<ConDrawer | ConDialogo>(componente);
    fixture.autoDetectChanges();
    await esperar();

    await clicEnElFondo();

    expect(confirmaciones()).toBe(1);
    expect(fixture.componentInstance.abierto()).toBe(true);
  });

  it('«Seguir editando» deja el drawer abierto y vuelve a preguntar en el siguiente intento', async () => {
    const fixture = TestBed.createComponent(ConDrawer);
    fixture.autoDetectChanges();
    await esperar();

    await clicEnElFondo();
    await responder('Seguir editando');
    expect(confirmaciones()).toBe(0);
    expect(fixture.componentInstance.abierto()).toBe(true);

    await clicEnElFondo();
    expect(confirmaciones()).toBe(1);
    await responder('Salir sin guardar');
    expect(confirmaciones()).toBe(0);
    expect(fixture.componentInstance.abierto()).toBe(false);
  });
});
