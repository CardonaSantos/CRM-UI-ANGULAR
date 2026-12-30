import { ChangeDetectionStrategy, Component, computed, inject, signal, viewChild } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppButton,
  AppConfirm,
  confirmCreate,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppStack,
  AppSteps,
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { injectCrearCliente, injectSubirArchivosCliente } from '../data-access/clientes.queries';
import { PASO_REVISAR, PASOS_ALTA, TITULOS_ALTA } from '../ui/cliente-alta-pasos';
import { ClienteAltaResumen } from '../ui/cliente-alta-resumen';
import { ClienteAltaTelefonos } from '../ui/cliente-alta-telefonos';
import { CATEGORIA_INICIAL, ClienteArchivosCampos, type FilaArchivo } from '../ui/cliente-archivos-campos';
import type { ContactoItem } from '../ui/cliente-contactos';
import { ClienteDatosCampos } from '../ui/cliente-datos-campos';
import { CLIENTE_VACIO, type ClienteFormValue, clienteBody, clienteRules } from '../ui/cliente-form';
import { ClienteServicioCampos } from '../ui/cliente-servicio-campos';
import { ClienteUbicacionCampos } from '../ui/cliente-ubicacion-campos';

const LISTA = '/clientes';
const PASO_TELEFONOS = 1;

/** Alta de un cliente paso a paso. Crea también su primera factura y, con ella, su cobranza. */
@Component({
  selector: 'nv-cliente-create-page',
  imports: [
    AppPage,
    AppStack,
    AppSteps,
    AppSection,
    AppButton,
    AppFormActions,
    ClienteDatosCampos,
    ClienteAltaTelefonos,
    ClienteUbicacionCampos,
    ClienteServicioCampos,
    ClienteArchivosCampos,
    ClienteAltaResumen,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nuevo cliente" [backLink]="lista" [breadcrumbs]="migas">
      <form novalidate (submit)="onSubmit($event)">
        <app-stack gap="md">
          <app-steps [steps]="titulos" [current]="paso()" [reached]="alcanzado()" [disabled]="guardando()" (currentChange)="irA($event)" />
          <app-section [title]="actual().encabezado" [description]="actual().descripcion">
            <!-- Oculto y no destruido: así un número a medias no se pierde al ir y volver. -->
            @if (alcanzado() >= pasoTelefonos) {
              <div [hidden]="paso() !== pasoTelefonos">
                <nv-cliente-alta-telefonos [(contactos)]="contactos" [titular]="titular()" />
              </div>
            }
            @switch (paso()) {
              @case (0) {
                <nv-cliente-datos-campos [f]="f" [conTelefono]="false" [conReferencia]="false" />
              }
              @case (1) {}
              @case (2) {
                <nv-cliente-ubicacion-campos [f]="f" />
              }
              @case (3) {
                <nv-cliente-servicio-campos [f]="f" modo="alta" />
              }
              @case (4) {
                <nv-cliente-archivos-campos [(filas)]="filas" [(categoria)]="categoria" />
              }
              @default {
                <nv-cliente-alta-resumen [v]="valor()" [contactos]="contactos()" [archivos]="filas().length" (corregir)="irA($event)" />
              }
            }
          </app-section>
          <app-form-actions
            [submitLabel]="paso() === revisar ? 'Crear cliente' : 'Siguiente'"
            [loading]="guardando()"
            [hasExtra]="paso() > 0"
            (cancelled)="volver()"
          >
            @if (paso() > 0) {
              <app-button variant="outline" leftIcon="lucideArrowLeft" [disabled]="guardando()" (click)="irA(paso() - 1)">Anterior</app-button>
            }
          </app-form-actions>
        </app-stack>
      </form>
    </app-page>
  `,
})
export class ClienteCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  private readonly crear = injectCrearCliente();
  private readonly subir = injectSubirArchivosCliente();

  protected readonly lista = LISTA;
  protected readonly migas = [{ label: 'Clientes', link: LISTA }, { label: 'Nuevo cliente' }];
  protected readonly titulos = TITULOS_ALTA;
  protected readonly revisar = PASO_REVISAR;
  protected readonly pasoTelefonos = PASO_TELEFONOS;
  private readonly telefonos = viewChild(ClienteAltaTelefonos);

  private readonly model = signal<ClienteFormValue>(CLIENTE_VACIO);
  protected readonly f = form(this.model, (p) => clienteRules(p, true));
  protected readonly valor = this.model.asReadonly();
  protected readonly titular = computed(() => `${this.model().nombre} ${this.model().apellidos}`.trim());

  /** Teléfonos y fotos se anotan aquí y viajan al crear: el cliente todavía no existe. */
  protected readonly contactos = signal<ContactoItem[]>([]);
  protected readonly filas = signal<FilaArchivo[]>([]);
  protected readonly categoria = signal(CATEGORIA_INICIAL);

  protected readonly paso = signal(0);
  protected readonly alcanzado = signal(0);
  protected readonly actual = computed(() => PASOS_ALTA[this.paso()]);
  protected readonly guardando = computed(() => this.crear.isPending() || this.subir.isPending());

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty() || this.contactos().length > 0 || this.filas().length > 0);

  protected volver(): void {
    this.history.back(LISTA);
  }

  /** `Enter` o el botón principal: avanza de paso y, en el último, crea. */
  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.paso() === PASO_REVISAR) void this.crearCliente();
    else if (this.pasoValido(this.paso())) void this.irA(this.paso() + 1);
  }

  /** Pasar de largo los teléfonos con un número a medias lo perdería: se guarda o se vuelve a él. */
  protected async irA(destino: number): Promise<void> {
    if (destino > PASO_TELEFONOS && !(await (this.telefonos()?.guardarPendiente() ?? true))) destino = PASO_TELEFONOS;
    this.alcanzado.update((max) => Math.max(max, destino));
    this.paso.set(destino);
  }

  /** Marca los campos del paso para que se vean sus errores. */
  private pasoValido(indice: number): boolean {
    const campos = PASOS_ALTA[indice].campos.map((campo) => this.f[campo]());
    for (const campo of campos) campo.markAsTouched();
    return campos.every((campo) => !campo.invalid());
  }

  /** Lo corregido al volver atrás, o rechazado por el servidor, lleva a su paso. */
  private irAlPrimerError(): boolean {
    const malo = PASOS_ALTA.findIndex((_, i) => !this.pasoValido(i));
    if (malo >= 0) this.paso.set(malo);
    return malo >= 0;
  }

  private async crearCliente(): Promise<void> {
    if (this.irAlPrimerError()) return;
    const enviado = await submit(this.f, async () => {
      const ok = await confirmCreate(this.confirm, `el cliente «${this.model().nombre.trim()}»`, {
        description: 'Se emitirá su primera factura con el plan elegido.',
        confirmLabel: 'Crear cliente',
      });
      if (!ok) return undefined;
      let id: number;
      try {
        ({ id } = await this.crear.mutateAsync(clienteBody(this.model(), this.contactos())));
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      await this.terminar(id);
      return undefined;
    });
    if (!enviado) this.irAlPrimerError();
  }

  /** El cliente ya existe: si las fotos fallan, se reintentan desde su ficha. */
  private async terminar(id: number): Promise<void> {
    this.toast.success('Cliente creado');
    const archivos = this.filas().map((f) => ({ file: f.file, titulo: f.titulo.trim(), descripcion: f.descripcion.trim() }));
    let destino = LISTA;
    if (archivos.length) {
      try {
        await this.subir.mutateAsync({ id, categoria: this.categoria(), archivos });
      } catch {
        destino = `${LISTA}/${id}?tab=archivos`; // El motivo ya salió en su aviso.
      }
    }
    this.unsaved.markSaved();
    await this.router.navigateByUrl(destino, { replaceUrl: true });
  }
}
