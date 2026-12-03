import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input } from '@angular/core';

export type AppPrintFormat = 'a4' | 'ticket';

const HOJA: Record<AppPrintFormat, string> = {
  a4: 'w-full max-w-3xl gap-5 rounded-xl p-5 text-sm sm:p-8 print:max-w-none',
  ticket: 'w-[80mm] max-w-full gap-2 p-[4mm] font-mono text-xs font-semibold print:mx-0',
};

/** Píxeles CSS a milímetros. */
const aMm = (px: number) => Math.ceil((px * 25.4) / 96);

/**
 * Hoja para imprimir o guardar como PDF desde el navegador. Se ve como papel en cualquier tema y, al
 * imprimir, el menú y las barras desaparecen (reglas en `app-theme.css`). Dentro, texto y divisiones
 * simples: sin componentes con colores del tema.
 *
 * `format="ticket"`: rollo térmico de 80 mm; la página sale sin márgenes y del alto del contenido.
 */
@Component({
  selector: 'app-print-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'clases()', '(window:beforeprint)': 'ajustarPagina()' },
  template: '<ng-content />',
})
export class AppPrintSheet {
  readonly format = input<AppPrintFormat>('a4');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private regla: HTMLStyleElement | null = null;

  protected readonly clases = computed(
    () => `mx-auto flex flex-col border bg-white text-black shadow-sm print:rounded-none print:border-0 print:shadow-none ${HOJA[this.format()]} ${this.format() === 'a4' ? 'print:p-0' : ''}`,
  );

  constructor() {
    effect(() => (this.format() === 'ticket' ? this.ajustarPagina() : this.quitarRegla()));
    inject(DestroyRef).onDestroy(() => this.quitarRegla());
  }

  /** El tamaño de la página solo se puede decir con una regla `@page`: se pone mientras la hoja es un ticket. */
  protected ajustarPagina(): void {
    if (this.format() !== 'ticket') return;
    this.regla ??= this.document.head.appendChild(this.document.createElement('style'));
    const alto = aMm(this.host.offsetHeight);
    const tamano = alto > 0 ? `size: 80mm ${Math.max(alto + 4, 81)}mm; ` : '';
    this.regla.textContent = `@media print { @page { ${tamano}margin: 0; } }`;
  }

  private quitarRegla(): void {
    this.regla?.remove();
    this.regla = null;
  }
}
