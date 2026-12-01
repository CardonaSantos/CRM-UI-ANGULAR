import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { HlmToggleGroupImports } from '@nova/ui/toggle-group';
import type { AppOption } from '../form/control-base';

/**
 * Elegir una de pocas vistas, compacto y siempre con una marcada. En la barra de
 * `app-page` va con `appPageTabs`. Para pestañas con su contenido, `app-tabs`.
 */
@Component({
  selector: 'app-segmented',
  imports: [HlmToggleGroupImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0 overflow-x-auto' },
  template: `
    <hlm-toggle-group
      type="single"
      variant="outline"
      [nullable]="false"
      [value]="value()"
      (valueChange)="elegir($any($event))"
      [attr.aria-label]="ariaLabel()"
    >
      @for (option of options(); track option.value) {
        <button
          hlmToggleGroupItem
          class="data-[state=on]:bg-primary/10 data-[state=on]:text-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
          [value]="option.value"
          [disabled]="!!option.disabled"
        >
          {{ option.label }}
        </button>
      }
    </hlm-toggle-group>
  `,
})
export class AppSegmented<T extends string> {
  readonly options = input.required<readonly AppOption<T>[]>();
  readonly value = model.required<T>();
  readonly ariaLabel = input.required<string>();

  protected elegir(value: T | null | undefined): void {
    if (value) this.value.set(value);
  }
}
