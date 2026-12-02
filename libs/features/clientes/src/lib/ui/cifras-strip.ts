import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type AppTone, TONE_TEXT, formatMoney } from '@nova/app';

export interface Cifra {
  label: string;
  value: number;
  /** `money` con formato de moneda; `number` tal cual. */
  kind?: 'money' | 'number';
  tone?: AppTone;
}

/** Una sola tarjeta chica con las cifras de un resumen, lado a lado (se parte en filas en pantallas angostas). */
@Component({
  selector: 'nv-cifras-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl class="bg-card grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border px-4 py-3 shadow-xs sm:grid-flow-col sm:auto-cols-fr">
      @for (c of cifras(); track c.label) {
        <div class="flex min-w-0 flex-col">
          <dt class="text-muted-foreground truncate text-xs font-medium tracking-wide uppercase">{{ c.label }}</dt>
          <dd class="text-lg font-semibold tabular-nums" [class]="c.tone ? tono[c.tone] : ''">
            {{ c.kind === 'number' ? c.value : dinero(c.value) }}
          </dd>
        </div>
      }
    </dl>
  `,
})
export class CifrasStrip {
  readonly cifras = input.required<readonly Cifra[]>();

  protected readonly tono = TONE_TEXT;
  protected readonly dinero = formatMoney;
}
