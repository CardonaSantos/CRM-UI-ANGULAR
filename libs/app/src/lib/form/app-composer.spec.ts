import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { KIT_ICONS } from '../icons';
import { AppComposer } from './app-composer';

@Component({
  imports: [AppComposer],
  template: `<app-composer [(text)]="texto" (sent)="enviados = enviados + 1" />`,
})
class Anfitrion {
  readonly texto = signal('');
  enviados = 0;
}

describe('app-composer', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] }));

  async function montar(texto: string) {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.componentInstance.texto.set(texto);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const area = (fixture.nativeElement as HTMLElement).querySelector('textarea') as HTMLTextAreaElement;
    const enter = (opciones: KeyboardEventInit = {}) => {
      const evento = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...opciones });
      area.dispatchEvent(evento);
      return evento;
    };
    return { fixture, host: fixture.componentInstance, enter };
  }

  it('Enter envía y no deja un salto de línea', async () => {
    const { host, enter } = await montar('Señal estable');

    expect(enter().defaultPrevented).toBe(true);
    expect(host.enviados).toBe(1);
  });

  it('Shift+Enter es salto de línea y sin texto no se envía', async () => {
    const { fixture, host, enter } = await montar('Primera línea');
    expect(enter({ shiftKey: true }).defaultPrevented).toBe(false);
    expect(host.enviados).toBe(0);

    host.texto.set('   ');
    await fixture.whenStable();
    enter();
    expect(host.enviados).toBe(0);
  });
});
