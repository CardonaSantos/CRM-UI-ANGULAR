import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, output, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePaperclip, lucideSend } from '@ng-icons/lucide';
import { AppToast } from '../feedback/app-toast';
import { AppButton, AppIconButton } from '../primitives/app-button';
import { AppTextarea } from './app-textarea';
import { filtrarArchivos } from './file-rules';

let serie = 0;

/**
 * Caja para responder en una conversación, en una línea: adjuntar fotos, escribir y enviar.
 * Enter envía y Shift+Enter hace salto de línea; en pantallas táctiles Enter siempre salta de
 * línea y se envía con el botón. No guarda nada: quien la usa lleva `text` y `files` y envía en `sent`.
 */
@Component({
  selector: 'app-composer',
  imports: [AppTextarea, AppButton, AppIconButton],
  providers: [provideIcons({ lucidePaperclip, lucideSend })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-2' },
  template: `
    @if (files().length) {
      <ul class="flex flex-wrap gap-3 pt-1" aria-label="Fotos adjuntas">
        @for (file of files(); track $index) {
          <li class="relative">
            <img class="bg-muted size-14 rounded-md border object-cover" [src]="previews()[$index]" [alt]="file.name" />
            <span class="bg-background absolute -end-2 -top-2 flex rounded-full border">
              <app-icon-button icon="lucideX" size="sm" [label]="'Quitar ' + file.name" [tooltip]="false" (click)="quitar($index)" />
            </span>
          </li>
        }
      </ul>
    }
    <div class="flex items-end gap-2">
      <app-icon-button icon="lucidePaperclip" label="Adjuntar fotos" variant="outline" [disabled]="files().length >= maxFiles()" (click)="selector.click()" />
      <label class="sr-only" [for]="inputId">{{ label() }}</label>
      <app-textarea
        class="min-w-0 flex-1 [&_textarea]:max-h-32 [&_textarea]:min-h-9 [&_textarea]:py-1.5"
        [inputId]="inputId"
        [rows]="1"
        [placeholder]="placeholder()"
        [maxLength]="maxLength()"
        [counter]="false"
        [value]="text()"
        (valueChange)="text.set($event)"
        (keydown.enter)="alPulsarEnter($any($event))"
      />
      <app-button leftIcon="lucideSend" ariaLabel="Enviar" [loading]="sending()" [disabled]="vacio()" (click)="enviar()" />
    </div>
    <input #selector type="file" class="hidden" [accept]="accept()" multiple (change)="alElegir($event)" />
  `,
})
export class AppComposer {
  private readonly toast = inject(AppToast);

  readonly text = model('');
  readonly files = model<File[]>([]);
  readonly label = input('Nuevo comentario');
  readonly placeholder = input('Escribe un comentario…');
  readonly maxLength = input(2000);
  readonly accept = input('image/jpeg,image/png,image/webp');
  readonly maxFiles = input(5);
  readonly maxSizeMb = input(8);
  readonly sending = input(false);
  /** Pidió enviar y hay algo que mandar. */
  readonly sent = output<void>();

  protected readonly inputId = `app-composer-${++serie}`;
  protected readonly vacio = computed(() => !this.text().trim() && !this.files().length);
  protected readonly previews = signal<readonly string[]>([]);

  constructor() {
    effect((onCleanup) => {
      const urls = this.files().map((f) => (URL.createObjectURL ? URL.createObjectURL(f) : ''));
      this.previews.set(urls);
      onCleanup(() => urls.forEach((url) => url && URL.revokeObjectURL(url)));
    });
  }

  protected alPulsarEnter(event: KeyboardEvent): void {
    if (event.shiftKey || event.isComposing) return;
    if (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) return;
    event.preventDefault();
    this.enviar();
  }

  protected enviar(): void {
    if (!this.vacio() && !this.sending()) this.sent.emit();
  }

  protected alElegir(event: Event): void {
    const el = event.target as HTMLInputElement;
    const ok = filtrarArchivos(Array.from(el.files ?? []), this.accept(), this.maxSizeMb(), this.toast);
    el.value = '';
    if (ok.length) this.files.set([...this.files(), ...ok].slice(0, this.maxFiles()));
  }

  protected quitar(index: number): void {
    this.files.update((files) => files.filter((_, i) => i !== index));
  }
}
