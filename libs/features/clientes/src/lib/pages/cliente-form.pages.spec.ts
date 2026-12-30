import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, type WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { AppConfirm, KIT_ICONS } from '@nova/app';
import { AuthStore, RolUsuario } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import { CLIENTES_ROUTES } from '../clientes.routes';
import type { ClienteEdicion } from '../data-access/clientes.models';
import type { ClienteFormValue } from '../ui/cliente-form';
import { datosDeSoloLectura } from './cliente-edit.page';

@Component({ template: '' })
class Vacia {}

const EDICION: ClienteEdicion = {
  id: 7,
  nombre: 'Ana',
  apellidos: 'Pérez',
  telefono: '5555-1234',
  direccion: null,
  dpi: null,
  enviarRecordatorio: true,
  observaciones: null,
  contactoReferenciaNombre: null,
  contactoReferenciaTelefono: null,
  contactos: [
    {
      id: 31,
      clienteId: 7,
      nombre: 'Rosa López',
      telefono: '4444-0000',
      relacion: 'FAMILIAR',
      whatsapp: true,
      esPrincipal: false,
      nota: null,
      creadoEn: '2026-11-01T12:00:00.000Z',
      actualizadoEn: '2026-11-01T12:00:00.000Z',
    },
  ],
  estado: 'ACTIVO',
  estadoCobranza: 'MOROSO',
  coordenadas: [],
  ip: '10.0.0.7',
  gateway: '10.0.0.1',
  mascara: '255.255.255.0',
  contrasenaWifi: null,
  ssidRouter: null,
  fechaInstalacion: null,
  departamento: { id: 1, nombre: 'Guatemala' },
  municipio: { id: 2, nombre: 'Mixco' },
  sector: null,
  zonaFacturacion: { id: 4, nombre: 'Zona A' },
  servicioWifi: { id: 6, nombre: '10 Mbps', velocidad: '10' },
  servicios: [],
  mikrotik: { id: 5, nombre: 'RB-1100' },
};

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const token = (rol: RolUsuario) =>
  `${b64({ alg: 'none' })}.${b64({ sub: 1, nombre: 'Luis', correo: 'luis@nova.gt', rol, activo: true, empresaId: 1, exp: Math.floor(Date.now() / 1000) + 3600 })}.x`;

describe('Clientes: alta y edición', () => {
  let http: HttpTestingController;
  const confirmar = vi.fn(() => Promise.resolve(true));

  beforeEach(() => {
    confirmar.mockClear();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'clientes', children: CLIENTES_ROUTES },
            { path: '**', component: Vacia },
          ],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
        { provide: AppConfirm, useValue: { ask: confirmar } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthStore).setSession({ access_token: token(RolUsuario.SUPER_ADMIN), refresh_token: 'r1', expires_in: 1200 });
  });

  /** Los catálogos de los combos no importan aquí: se contestan vacíos para que la página quede estable. */
  const catalogos = () => http.match((r) => !r.url.includes('internet-customer')).forEach((r) => r.flush([]));
  const enviar = async (el: HTMLElement) => {
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve));
  };

  const pausa = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

  /** El alta abierta, con atajos para pulsar, escribir y llenar el formulario sin pasar por los combos. */
  async function abrirAlta() {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/nuevo');
    const el = harness.routeNativeElement as HTMLElement;
    const pagina = harness.routeDebugElement?.componentInstance as unknown as {
      model: WritableSignal<ClienteFormValue>;
      filas: WritableSignal<{ file: File; titulo: string; descripcion: string }[]>;
    };
    const estable = async () => {
      await pausa();
      harness.fixture.detectChanges();
      catalogos();
      await harness.fixture.whenStable();
    };
    await estable();
    const siguiente = async () => {
      await enviar(el);
      await estable();
    };
    const pulsar = async (texto: string) => {
      ([...el.querySelectorAll('button')].find((b) => b.textContent?.includes(texto)) as HTMLButtonElement).click();
      await pausa(50);
      harness.fixture.detectChanges();
    };
    const escribir = (id: string, valor: string) => {
      const campo = el.querySelector(`#contacto-${id}`) as HTMLInputElement;
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
    };
    /** Llena el formulario de contacto de la sección y lo guarda; lo que no se pasa, se queda como venía. */
    const anotar = async (campos: Record<string, string>) => {
      if (!el.querySelector('#contacto-telefono')) await pulsar('Agregar contacto');
      for (const [id, valor] of Object.entries(campos)) escribir(id, valor);
      await pulsar('Agregar número');
    };
    const llenar = (valores: Partial<ClienteFormValue>) => pagina.model.update((v) => ({ ...v, ...valores }));
    return { harness, el, pagina, siguiente, pulsar, escribir, anotar, llenar, estable };
  }

  const COMPLETO = { nombre: 'Ana', apellidos: 'Pérez', departamentoId: 1, municipioId: 2, zonaFacturacionId: 4, servicioWifiId: 6 };

  it('el alta va por pasos y no avanza con el paso incompleto', async () => {
    const { el, siguiente, llenar } = await abrirAlta();
    expect(el.textContent).toContain('Paso 1 de 6');

    await siguiente();
    expect(el.textContent).toContain('El nombre es obligatorio');
    expect(el.textContent).toContain('Paso 1 de 6');

    llenar({ nombre: 'Ana' });
    await siguiente();
    // El primer número se escribe ahí mismo, sin abrir nada.
    expect(el.querySelector('#contacto-telefono')).not.toBeNull();
    await siguiente();
    await siguiente();

    expect(el.textContent).toContain('Paso 3 de 6');
    expect(el.textContent).toContain('Elige el departamento');
    expect(http.match((r) => r.method === 'POST')).toHaveLength(0);
  });

  it('en el alta, el primer número queda como principal y se cambia sin llamar al servidor', async () => {
    const { el, siguiente, pulsar, anotar, llenar } = await abrirAlta();
    llenar({ nombre: 'Ana', apellidos: 'Pérez' });
    await siguiente();

    await anotar({ telefono: '5555-1234' });
    expect(el.textContent).toContain('Ana Pérez');
    expect(el.textContent).toContain('Principal');
    expect(el.textContent).toContain('0 de 10');

    await anotar({ nombre: 'Rosa López', telefono: '4444-0000' });
    expect(el.textContent).toContain('1 de 10');
    await pulsar('Hacer principal');

    expect(confirmar).not.toHaveBeenCalled();
    expect(el.textContent?.indexOf('Rosa López')).toBeLessThan((el.textContent ?? '').indexOf('Ana Pérez'));
    expect(http.match((r) => r.url.includes('/contactos'))).toHaveLength(0);
  });

  it('un número a medias no se pierde al avanzar, y con `Enter` se agrega sin cambiar de paso', async () => {
    const { el, siguiente, escribir, pulsar, llenar, estable } = await abrirAlta();
    llenar({ nombre: 'Ana' });
    await siguiente();

    escribir('telefono', '123');
    await siguiente();
    expect(el.textContent).toContain('Paso 2 de 6');
    expect(el.textContent).toContain('De 7 a 20 caracteres');

    escribir('telefono', '5555-1234');
    await siguiente();
    expect(el.textContent).toContain('Paso 3 de 6');

    await pulsar('Anterior');
    await estable();
    await pulsar('Agregar contacto');
    escribir('nombre', 'Rosa López');
    escribir('telefono', '4444-0000');
    (el.querySelector('#contacto-telefono') as HTMLInputElement).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await estable();

    expect(el.textContent).toContain('Paso 2 de 6');
    expect(el.textContent).toContain('1 de 10');
    expect(el.querySelector('#contacto-telefono')).toBeNull();
  });

  it('la coordenada mal pegada se marca en su campo', async () => {
    const { el, siguiente, llenar } = await abrirAlta();
    llenar({ nombre: 'Ana' });
    await siguiente();
    await siguiente();
    const campo = el.querySelector('#cliente-coordenadas') as HTMLInputElement;
    campo.value = 'a ver dónde queda';
    campo.dispatchEvent(new Event('input'));

    await siguiente();

    expect(el.textContent).toContain('Pega las coordenadas como las copia Google Maps');
  });

  it('crea con el principal marcado y, si las fotos fallan, deja en la ficha para reintentar', async () => {
    const { el, pagina, siguiente, anotar, llenar } = await abrirAlta();
    llenar(COMPLETO);
    await siguiente();
    await anotar({ telefono: '5555-1234' });
    for (let i = 0; i < 3; i++) await siguiente();
    pagina.filas.set([{ file: new File(['x'], 'casa.jpg', { type: 'image/jpeg' }), titulo: 'Imagen 1', descripcion: '' }]);
    await siguiente();

    expect(el.textContent).toContain('primera factura');
    expect(el.textContent).toContain('5555-1234 · recibe mensajes');
    // Sin esperar a que todo quede quieto: el alta está pendiente de respuesta.
    await enviar(el);

    expect(confirmar).toHaveBeenCalledOnce();
    const alta = http.expectOne((r) => r.method === 'POST' && r.url === '/api/internet-customer/create-new-customer');
    expect(alta.request.body.telefono).toBeUndefined();
    expect(alta.request.body.contactos).toEqual([
      { nombre: 'Ana Pérez', telefono: '5555-1234', relacion: 'TITULAR', whatsapp: true, esPrincipal: true },
    ]);
    alta.flush({ id: 9 });
    await pausa(50);
    http.expectOne('/api/media/batch').flush({ message: 'falló' }, { status: 502, statusText: 'Bad Gateway' });
    await pausa(50);

    expect(TestBed.inject(Router).url).toBe('/clientes/9?tab=archivos');
  });

  it('la edición llena el formulario, muestra lo que no se edita y envía solo lo que cambió', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/7/editar');
    http.expectOne('/api/internet-customer/get-customer-to-edit/7').flush(EDICION);
    // Con el cliente cargado, el formulario pide municipios y sectores: se contestan también.
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      harness.fixture.detectChanges();
      catalogos();
    }
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;

    const nombre = el.querySelector('#cliente-nombre') as HTMLInputElement;
    expect(nombre.value).toBe('Ana');
    expect(el.textContent).toContain('10.0.0.7');
    expect(el.textContent).toContain('RB-1100');
    expect(el.textContent).toContain('Rosa López');
    expect(el.textContent).toContain('PPPoE');

    nombre.value = 'Ana María';
    nombre.dispatchEvent(new Event('input'));
    await enviar(el);

    expect(confirmar).toHaveBeenCalledOnce();
    const peticion = http.expectOne((r) => r.method === 'PATCH');
    expect(peticion.request.url).toBe('/api/internet-customer/update-customer/7');
    expect(peticion.request.body).toEqual({ nombre: 'Ana María' });
  });

  it('si no se confirma, la edición no envía nada', async () => {
    confirmar.mockResolvedValueOnce(false);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/7/editar');
    http.expectOne('/api/internet-customer/get-customer-to-edit/7').flush(EDICION);
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      harness.fixture.detectChanges();
      catalogos();
    }
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    const nombre = el.querySelector('#cliente-nombre') as HTMLInputElement;
    nombre.value = 'Ana María';
    nombre.dispatchEvent(new Event('input'));
    await enviar(el);

    expect(confirmar).toHaveBeenCalledOnce();
    expect(http.match((r) => r.method === 'PATCH')).toHaveLength(0);
  });

  it('con principal en la lista, el teléfono se maneja ahí y se puede cambiar', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/7/editar');
    const [rosa] = EDICION.contactos;
    const titular = { ...rosa, id: 30, nombre: 'Titular', telefono: '5555-1234', relacion: 'TITULAR' as const, esPrincipal: true };
    http.expectOne('/api/internet-customer/get-customer-to-edit/7').flush({ ...EDICION, contactos: [titular, { ...rosa, whatsapp: false }] });
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      harness.fixture.detectChanges();
      catalogos();
    }
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;

    expect(el.querySelector('#cliente-telefono')).toBeNull();
    expect(el.querySelector('#cliente-ref-telefono')).not.toBeNull();
    const botones = [...el.querySelectorAll('button')];
    expect(botones.filter((b) => b.getAttribute('aria-label') === 'Quitar contacto')).toHaveLength(1);

    const principal = botones.filter((b) => b.textContent?.includes('Hacer principal'));
    expect(principal).toHaveLength(1);
    principal[0].click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(confirmar).toHaveBeenCalledOnce();
    http.expectOne((r) => r.method === 'POST' && r.url === '/api/internet-customer/7/contactos/31/principal');
  });

  it('al editar, un contacto nuevo se confirma y se guarda al momento', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/7/editar');
    http.expectOne('/api/internet-customer/get-customer-to-edit/7').flush(EDICION);
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      harness.fixture.detectChanges();
      catalogos();
    }
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    const pulsar = async (texto: string) => {
      ([...el.querySelectorAll('button')].find((b) => b.textContent?.includes(texto)) as HTMLButtonElement).click();
      await new Promise((resolve) => setTimeout(resolve, 50));
      harness.fixture.detectChanges();
    };

    await pulsar('Agregar contacto');
    for (const [id, valor] of [['nombre', 'Luis'], ['telefono', '3333-0000']]) {
      const campo = el.querySelector(`#contacto-${id}`) as HTMLInputElement;
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
    }
    await pulsar('Agregar número');

    expect(confirmar).toHaveBeenCalledOnce();
    const peticion = http.expectOne((r) => r.method === 'POST' && r.url === '/api/internet-customer/7/contactos');
    expect(peticion.request.body).toEqual({ nombre: 'Luis', telefono: '3333-0000', relacion: 'FAMILIAR', whatsapp: false, nota: null });
  });

  it('los datos de solo lectura traen cobranza, IP y router', () => {
    expect(datosDeSoloLectura(EDICION).map((d) => [d.label, d.value])).toEqual([
      ['Cobranza', 'Moroso'],
      ['IP', '10.0.0.7'],
      ['Puerta de enlace', '10.0.0.1'],
      ['Máscara', '255.255.255.0'],
      ['Router', 'RB-1100'],
    ]);
  });
});
