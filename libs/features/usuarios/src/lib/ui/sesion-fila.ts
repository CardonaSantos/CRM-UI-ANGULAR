import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AppBadge, formatDateTime } from '@nova/app';
import type { SesionDeUsuario } from '../data-access/usuarios.models';
import { nombreDispositivo } from './sesion-dispositivo';

/** Una sesión abierta: equipo, red y fechas. Lo que se pueda hacer con ella va como contenido. */
@Component({
  selector: 'nv-sesion-fila',
  imports: [AppBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-wrap items-center gap-3 rounded-lg border p-3', role: 'listitem' },
  template: `
    <div class="flex min-w-0 flex-1 flex-col gap-0.5">
      <span class="flex flex-wrap items-center gap-2 font-medium">
        {{ dispositivo(sesion()) }}
        @if (sesion().actual) {
          <app-badge tone="success">Esta sesión</app-badge>
        }
      </span>
      <span class="text-muted-foreground text-xs">IP {{ sesion().ip || '—' }} · Iniciada {{ fecha(sesion().creadaEn) }}</span>
      <span class="text-muted-foreground text-xs">
        Última actividad {{ fecha(sesion().ultimaActividadEn) }} · Se cierra sola sin uso el {{ fecha(sesion().expiraInactividadEn) }}
      </span>
    </div>
    <ng-content />
  `,
})
export class SesionFila {
  readonly sesion = input.required<SesionDeUsuario>();
  protected readonly dispositivo = nombreDispositivo;
  protected readonly fecha = formatDateTime;
}
