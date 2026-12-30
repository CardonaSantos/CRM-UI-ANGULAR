import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { AppAlert, AppButton, AppConfirm, AppDataReady, AppDataState, AppSection, AppToast } from '@nova/app';
import { Authorization, AuthStore, CRM_PERMISSION, RolUsuario } from '@nova/core/auth';
import {
  injectCerrarSesionDeUsuario,
  injectCerrarSesionesDeUsuario,
  injectSesionesDeUsuario,
} from '../data-access/historial.queries';
import type { SesionDeUsuario } from '../data-access/usuarios.models';
import { nombreDispositivo } from './sesion-dispositivo';
import { SesionFila } from './sesion-fila';

/** Dónde está abierta la cuenta de otra persona. Cerrar la saca del sistema al momento. */
@Component({
  selector: 'nv-sesiones-usuario',
  imports: [AppAlert, AppButton, AppDataState, AppDataReady, AppSection, SesionFila],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section title="Sesiones abiertas" description="Cerrar no impide que vuelva a entrar; para eso, desactiva la cuenta.">
      @if (propio()) {
        <app-alert tone="info">Tus propias sesiones se cierran desde tu perfil.</app-alert>
      } @else if (reservada()) {
        <app-alert tone="info">Las sesiones de un super administrador solo las cierra otro super administrador.</app-alert>
      }
      <app-data-state [query]="sesiones" loadingShape="block" [loadingLines]="3" [empty]="sesiones.data()?.length === 0" emptyTitle="No tiene sesiones abiertas">
        <ng-template appDataReady let-lista>
          <div class="flex flex-col gap-3" role="list" aria-label="Sesiones abiertas">
            @for (sesion of lista; track sesion.id) {
              <nv-sesion-fila [sesion]="sesion">
                @if (cerrable()) {
                  <app-button variant="outline" [loading]="cerrandoId() === sesion.id" (click)="cerrar(sesion)">Cerrar sesión</app-button>
                }
              </nv-sesion-fila>
            }
          </div>
          @if (cerrable() && lista.length > 1) {
            <app-button variant="danger" [loading]="cerrarTodas.isPending()" (click)="cerrarTodo()">
              Cerrar todas las sesiones ({{ lista.length }})
            </app-button>
          }
        </ng-template>
      </app-data-state>
    </app-section>
  `,
})
export class SesionesUsuario {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly puedeCerrar = inject(Authorization).can(CRM_PERMISSION.USUARIOS_SESIONES);
  private readonly auth = inject(AuthStore);

  readonly usuarioId = input.required<number>();
  readonly nombre = input.required<string>();
  readonly propio = input(false);
  readonly rol = input.required<RolUsuario>();

  /** La regla la aplica el servidor; aquí solo no se ofrece. */
  protected readonly reservada = computed(
    () => this.rol() === RolUsuario.SUPER_ADMIN && this.auth.role() !== RolUsuario.SUPER_ADMIN,
  );
  protected readonly cerrable = computed(() => this.puedeCerrar && !this.propio() && !this.reservada());

  protected readonly sesiones = injectSesionesDeUsuario(() => this.usuarioId());
  private readonly cerrarUna = injectCerrarSesionDeUsuario();
  protected readonly cerrarTodas = injectCerrarSesionesDeUsuario();
  protected readonly cerrandoId = signal<string | null>(null);

  protected async cerrar(sesion: SesionDeUsuario): Promise<void> {
    const ok = await this.confirm.ask({
      title: `¿Cerrar la sesión de ${this.nombre()} en ${nombreDispositivo(sesion)}?`,
      description: 'Ese equipo saldrá del sistema y tendrá que iniciar sesión de nuevo.',
      confirmLabel: 'Cerrar sesión',
      tone: 'danger',
    });
    if (!ok) return;
    this.cerrandoId.set(sesion.id);
    try {
      await this.cerrarUna.mutateAsync({ id: this.usuarioId(), sesionId: sesion.id });
    } catch {
      return; // El toast del servidor ya salió.
    } finally {
      this.cerrandoId.set(null);
    }
    this.toast.success('Sesión cerrada');
  }

  protected async cerrarTodo(): Promise<void> {
    const ok = await this.confirm.ask({
      title: `¿Cerrar todas las sesiones de ${this.nombre()}?`,
      description: 'Saldrá del sistema en todos sus equipos. Podrá volver a entrar con su contraseña.',
      confirmLabel: 'Cerrar todas',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      const { revocadas } = await this.cerrarTodas.mutateAsync(this.usuarioId());
      this.toast.success(revocadas === 1 ? 'Se cerró 1 sesión' : `Se cerraron ${revocadas} sesiones`);
    } catch {
      // El toast del servidor ya salió.
    }
  }
}
