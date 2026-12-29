import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { AppAlert, AppCombobox, AppDialog, AppField, AppFormActions, AppInput, AppTextarea, AppToast } from '@nova/app';
import { injectHomologacionesOpciones, injectPlanesOpciones } from '@nova/core/catalogs';
import type { CuentaDetalle } from '../data-access/cuentas.models';
import type { Ejecucion } from '../data-access/operaciones.models';
import { injectCambiarPlan } from '../data-access/operaciones.queries';
import { nuevaClave, rechazoDe } from './accion-datos';
import { AVISO_RECONEXION, opcionesDePlan } from './plan-datos';

interface Valor {
  plan: number | null;
  motivo: string;
  contrasena: string;
}

const VACIO: Valor = { plan: null, motivo: '', contrasena: '' };

/** Plan nuevo, motivo y contraseña. El server cambia el router y solo si sale bien guarda el plan. */
@Component({
  selector: 'nv-pppoe-plan-dialog',
  imports: [AppDialog, AppAlert, AppField, AppCombobox, AppInput, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog title="Cambiar plan" [unsaved]="f().dirty()" [open]="abierto()" (openChange)="abierto.set($event)">
      @if (abierto()) {
        <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
          <app-alert tone="info">
            La conexión de {{ cuenta().usuario }} se reinicia unos segundos. Si no vuelve a conectar, se restaura el plan anterior. El precio nuevo
            aplica desde la siguiente factura.
          </app-alert>
          <app-field label="Plan nuevo" for="plan-nuevo" hint="Solo los que tienen perfil en su router" [field]="f.plan">
            <app-combobox inputId="plan-nuevo" placeholder="Elegir plan" [options]="opciones()" [loading]="planes.isLoading() || homologaciones.isLoading()" [formField]="f.plan" />
          </app-field>
          <app-field label="Motivo" for="plan-motivo" [field]="f.motivo">
            <app-textarea inputId="plan-motivo" [rows]="2" [formField]="f.motivo" />
          </app-field>
          <app-field label="Tu contraseña" for="plan-contrasena" [field]="f.contrasena">
            <app-input inputId="plan-contrasena" type="password" autocomplete="current-password" [formField]="f.contrasena" />
          </app-field>
          @if (cambio.isPending()) {
            <app-alert tone="info">Hablando con el router. Puede tardar más de un minuto: no cierres la página.</app-alert>
          } @else if (rechazo(); as mensaje) {
            <app-alert tone="danger">{{ mensaje }}</app-alert>
          }
          <app-form-actions submitLabel="Cambiar plan" [loading]="cambio.isPending()" (cancelled)="dialog.requestClose()" />
        </form>
      }
    </app-dialog>
  `,
})
export class PppoePlanDialog {
  private readonly toast = inject(AppToast);
  protected readonly cambio = injectCambiarPlan();
  protected readonly planes = injectPlanesOpciones();
  protected readonly homologaciones = injectHomologacionesOpciones();

  readonly cuenta = input.required<CuentaDetalle>();
  readonly abierto = model(false);

  protected readonly opciones = computed(() => {
    const c = this.cuenta();
    return opcionesDePlan(this.planes.data() ?? [], this.homologaciones.data() ?? [], c.router.id, c.servicioInternet?.id ?? null);
  });
  protected readonly rechazo = signal<string | null>(null);

  private clave = '';
  private readonly model = signal<Valor>(VACIO);
  protected readonly f = form(this.model, (p) => {
    required(p.plan, { message: 'Elige el plan' });
    required(p.motivo, { message: 'Escribe el motivo' });
    minLength(p.motivo, 5, { message: 'Al menos 5 caracteres' });
    maxLength(p.motivo, 500, { message: 'Máximo 500 caracteres' });
    required(p.contrasena, { message: 'Ingresa tu contraseña' });
  });

  constructor() {
    // Cada apertura es una intención nueva: campos vacíos y otra clave.
    effect(() => {
      this.abierto();
      untracked(() => {
        this.clave = nuevaClave();
        this.rechazo.set(null);
        this.f().reset(VACIO);
      });
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const { plan, motivo, contrasena } = this.model();
      if (plan === null || this.cambio.isPending()) return undefined;
      this.rechazo.set(null);
      let ejecucion: Ejecucion;
      try {
        ejecucion = await this.cambio.mutateAsync({
          cuentaId: this.cuenta().cuentaPppoeId,
          solicitud: { servicioInternetId: plan, motivo: motivo.trim(), contrasenaActual: contrasena, claveIdempotencia: this.clave },
        });
      } catch (error) {
        const { contrasena: mala, mensaje } = rechazoDe(error);
        if (mala) return [{ kind: 'server', message: mensaje, fieldTree: this.f.contrasena }];
        this.rechazo.set(mensaje);
        return undefined;
      }
      // Si falló, queda escrito en la pantalla de la cuenta.
      if (ejecucion.estadoOperacion === 'EXITOSA') this.avisar(ejecucion);
      this.abierto.set(false);
      return undefined;
    });
  }

  private avisar({ resultado }: Ejecucion): void {
    const reconexion = resultado?.reconexion;
    if (!reconexion || reconexion === 'CONFIRMADA') this.toast.success('Plan cambiado');
    else this.toast.warning('Plan cambiado', AVISO_RECONEXION[reconexion]);
  }
}
