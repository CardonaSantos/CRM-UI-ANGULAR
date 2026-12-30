import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

/**
 * Pasos de un alta larga (patrones §8). Muestra en cuál se va y deja saltar a los ya alcanzados.
 * El contenido de cada paso y sus botones los pone la página. En móvil solo se ve el paso actual y el avance.
 */
@Component({
  selector: 'app-steps',
  imports: [NgIcon],
  providers: [provideIcons({ lucideCheck })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <div class="flex flex-col gap-2 md:hidden">
      <p class="text-sm font-medium">Paso {{ current() + 1 }} de {{ steps().length }} · {{ steps()[current()] }}</p>
      <div class="bg-muted h-1.5 overflow-hidden rounded-full" aria-hidden="true">
        <div class="bg-primary h-full rounded-full transition-all" [style.width.%]="avance()"></div>
      </div>
    </div>
    <nav class="hidden md:block" aria-label="Pasos">
      <ol class="flex flex-wrap items-center gap-1">
        @for (step of steps(); track step; let i = $index) {
          <li class="flex items-center gap-1">
            <button
              type="button"
              class="focus-visible:ring-ring flex items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none focus-visible:ring-2 enabled:hover:bg-muted disabled:opacity-50"
              [class.font-medium]="i === current()"
              [attr.aria-current]="i === current() ? 'step' : null"
              [disabled]="disabled() || i > limite()"
              (click)="currentChange.emit(i)"
            >
              <span
                class="flex size-6 items-center justify-center rounded-full border text-xs tabular-nums"
                [class]="i === current() ? 'bg-primary text-primary-foreground border-primary' : ''"
              >
                @if (i < limite() && i !== current()) {
                  <ng-icon name="lucideCheck" size="0.875rem" aria-hidden="true" />
                } @else {
                  {{ i + 1 }}
                }
              </span>
              {{ step }}
            </button>
            @if (!$last) {
              <span class="bg-border h-px w-4" aria-hidden="true"></span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class AppSteps {
  readonly steps = input.required<readonly string[]>();
  /** Índice del paso a la vista. */
  readonly current = input.required<number>();
  /** Paso pedido: la página decide si se cambia. */
  readonly currentChange = output<number>();
  /** Hasta qué paso se ha llegado: de ahí en adelante no se puede saltar. */
  readonly reached = input(0);
  readonly disabled = input(false);

  protected readonly limite = computed(() => Math.max(this.reached(), this.current()));
  protected readonly avance = computed(() => ((this.current() + 1) / this.steps().length) * 100);
}
