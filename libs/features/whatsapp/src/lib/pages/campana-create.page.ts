import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideSend } from '@ng-icons/lucide';
import {
  AppAlert,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppPage,
  type AppPageAction,
  formatNumber,
  injectUnsavedChanges,
  injectUrlState,
  urlText,
} from '@nova/app';
import {
  type Campania,
  type Destinatario,
  LIMITES_CAMPANIA,
} from '../data-access/campanas.models';
import {
  injectEnviarCampania,
  injectPlantillasAprobadas,
  injectTarifasCampania,
} from '../data-access/campanas.queries';
import {
  costoAproximado,
  motivoNoEnviable,
  pideImagen,
  problemaImagen,
  resumenEnvio,
} from '../ui/campana-datos';
import { CampanaMensaje } from '../ui/campana-mensaje';
import { CampanaResultado } from '../ui/campana-resultado';
import { DestinatarioSelector } from '../ui/destinatario-selector';

@Component({
  selector: 'nv-campana-create-page',
  imports: [
    AppPage,
    AppAlert,
    AppDataState,
    AppDataReady,
    CampanaMensaje,
    DestinatarioSelector,
    CampanaResultado,
  ],
  providers: [provideIcons({ lucideSend })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Enviar campaña"
      backLink="/"
      [breadcrumbs]="[{ label: 'Enviar campaña' }]"
      [actions]="acciones()"
    >
      @if (enviada(); as campania) {
        <nv-campana-resultado [campania]="campania" (otra)="reiniciar()" />
      } @else {
        <div class="flex flex-col gap-4">
          @if (intentado() && faltas().length) {
            <app-alert tone="warning" title="Antes de enviar">{{
              faltas().join(' ')
            }}</app-alert>
          }
          <app-data-state [query]="plantillas" loadingShape="block">
            <ng-template appDataReady let-lista>
              <nv-campana-mensaje
                [plantillas]="lista"
                [elegida]="plantilla()"
                [(imagen)]="imagen"
                (elegir)="elegir($event)"
              />
            </ng-template>
          </app-data-state>
          @if (plantillas.data()?.length === 0) {
            <app-alert tone="warning" title="No hay plantillas aprobadas"
              >Crea una en Plantillas Meta y espera a que WhatsApp la
              apruebe.</app-alert
            >
          }
          <p class="text-sm font-medium" aria-live="polite">{{ resumen() }}</p>
          <nv-destinatario-selector [(elegidos)]="elegidos" />
        </div>
      }
    </app-page>
  `,
})
export class CampanaCreatePage {
  private readonly confirm = inject(AppConfirm);
  protected readonly plantillas = injectPlantillasAprobadas();
  private readonly tarifas = injectTarifasCampania();
  private readonly enviar = injectEnviarCampania();

  private readonly url = injectUrlState({ plantilla: urlText() });
  protected readonly plantilla = computed(
    () =>
      this.plantillas
        .data()
        ?.find(
          (p) => p.id === this.url.value().plantilla && !motivoNoEnviable(p),
        ) ?? null,
  );
  protected readonly imagen = signal('');
  protected readonly elegidos = signal<readonly Destinatario[]>([]);
  protected readonly intentado = signal(false);
  protected readonly enviada = signal<Campania | null>(null);

  private readonly cuenta = computed(() => resumenEnvio(this.elegidos()));
  private readonly costo = computed(() =>
    costoAproximado(
      this.plantilla(),
      this.cuenta().mensajes,
      this.tarifas.data(),
    ),
  );
  protected readonly resumen = computed(() => {
    const { clientes, mensajes, sinTelefono } = this.cuenta();
    if (!clientes) return 'Todavía no has elegido clientes.';
    const costo = this.costo();
    return [
      `${formatNumber(clientes)} ${clientes === 1 ? 'cliente elegido' : 'clientes elegidos'}`,
      `unos ${formatNumber(mensajes)} ${mensajes === 1 ? 'mensaje' : 'mensajes'}`,
      sinTelefono ? `${formatNumber(sinTelefono)} sin teléfono válido` : '',
      costo ? `costo aproximado ${costo}` : '',
    ]
      .filter(Boolean)
      .join(' · ');
  });
  protected readonly faltas = computed(() => {
    const { clientes, mensajes } = this.cuenta();
    const imagen = pideImagen(this.plantilla())
      ? problemaImagen(this.imagen())
      : null;
    return [
      this.plantilla() ? '' : 'Elige una plantilla.',
      imagen ? `${imagen}.` : '',
      !clientes ? 'Elige al menos un cliente.' : '',
      clientes && !mensajes ? 'Ningún elegido tiene un teléfono válido.' : '',
      clientes > LIMITES_CAMPANIA.clientes
        ? `Una campaña admite hasta ${formatNumber(LIMITES_CAMPANIA.clientes)} clientes.`
        : '',
    ].filter(Boolean);
  });
  protected readonly acciones = computed<readonly AppPageAction[]>(() =>
    this.enviada()
      ? []
      : [
          {
            label: 'Enviar campaña',
            icon: 'lucideSend',
            primary: true,
            disabled: this.enviar.isPending(),
            run: () => void this.confirmarEnvio(),
          },
        ],
  );

  readonly unsaved = injectUnsavedChanges(
    () => !this.enviada() && this.elegidos().length > 0,
  );

  protected elegir(id: string | null): void {
    this.url.patch({ plantilla: id ?? '' });
    this.imagen.set('');
  }

  protected reiniciar(): void {
    this.url.patch({ plantilla: '' });
    this.imagen.set('');
    this.elegidos.set([]);
    this.intentado.set(false);
    this.enviada.set(null);
  }

  private async confirmarEnvio(): Promise<void> {
    this.intentado.set(true);
    const plantilla = this.plantilla();
    if (!plantilla || this.faltas().length || this.enviar.isPending()) return;
    const { clientes, mensajes } = this.cuenta();
    const costo = this.costo();
    const ok = await this.confirm.ask({
      title: `¿Enviar «${plantilla.name}» a ${formatNumber(clientes)} ${clientes === 1 ? 'cliente' : 'clientes'}?`,
      description: `Saldrán unos ${formatNumber(mensajes)} mensajes reales de WhatsApp${costo ? `, con un costo aproximado de ${costo}` : ''}. Una campaña en marcha no se puede detener.`,
      confirmLabel: 'Enviar campaña',
    });
    if (!ok) return;
    try {
      this.enviada.set(
        await this.enviar.mutateAsync({
          plantilla: plantilla.name,
          idioma: plantilla.language,
          clienteIds: this.elegidos().map((d) => d.id),
          ...(pideImagen(plantilla) && { imagenUrl: this.imagen().trim() }),
        }),
      );
    } catch {
      return; // El interceptor ya mostró el motivo.
    }
  }
}
