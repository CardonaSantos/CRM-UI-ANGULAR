import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppSteps } from './app-steps';

@Component({
  imports: [AppSteps],
  template: `<app-steps [steps]="['Datos', 'Teléfonos', 'Revisar']" [reached]="1" [(current)]="paso" />`,
})
class Host {
  readonly paso = signal(0);
}

describe('app-steps', () => {
  it('marca el paso actual y solo deja saltar hasta donde se ha llegado', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const botones = () => [...el.querySelectorAll('button')];

    expect(el.textContent).toContain('Paso 1 de 3');
    expect(botones()[0].getAttribute('aria-current')).toBe('step');
    expect(botones().map((b) => b.disabled)).toEqual([false, false, true]);

    botones()[1].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.paso()).toBe(1);
    expect(botones()[1].getAttribute('aria-current')).toBe('step');
  });
});
