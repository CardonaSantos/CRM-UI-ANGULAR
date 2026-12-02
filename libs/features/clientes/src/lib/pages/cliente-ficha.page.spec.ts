import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS } from '@nova/app';
import { AuthStore, RolUsuario } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import { CLIENTES_ROUTES } from '../clientes.routes';
import type { ClienteFicha } from '../data-access/clientes.models';
import { datosRed, datosZona, nombreFicha, ubicacionTexto } from '../ui/cliente-ficha-datos';

@Component({ template: '' })
class Vacia {}

const FICHA: ClienteFicha = {
  id: 7,
  nombre: 'Ana',
  apellidos: 'Pérez',
  telefono: '5555-1234',
  direccion: 'Zona 3',
  dpi: null,
  observaciones: null,
  contactoReferenciaNombre: 'Rosa',
  contactoReferenciaTelefono: '4444-0000',
  contactos: [],
  estadoCliente: 'ACTIVO',
  estadoCobranza: 'MOROSO',
  estadoServicioMikrotik: 'ACTIVO',
  servicioEstado: true,
  contrasenaWifi: 'secreta-123',
  ssidRouter: 'Casa Ana',
  fechaInstalacion: '2026-03-10T18:00:00.000Z',
  creadoEn: '2026-01-05T12:00:00.000Z',
  actualizadoEn: '2026-01-05T12:00:00.000Z',
  eliminadoEn: null,
  exclusionCorte: { excluido: false, motivo: null, excluidoPorId: null, excluidoEn: null },
  imagenes: [],
  asesor: null,
  servicio: { id: 6, nombre: 'Hogar 10', precio: 200, velocidad: '10' },
  municipio: { id: 2, nombre: 'Mixco' },
  departamento: { id: 1, nombre: 'Guatemala' },
  sector: null,
  empresa: null,
  mikrotik: { id: 5, nombre: 'RB-1100' },
  IP: { id: 1, direccion: '10.0.0.7', mascara: '255.255.255.0', gateway: '10.0.0.1' },
  ubicacion: { id: 1, latitud: 14.63, longitud: -90.5 },
  facturacionZona: {
    id: 4,
    nombre: 'Zona A',
    enviarRecordatorio: true,
    diaPago: 5,
    diaGeneracionFactura: 1,
    diaCorte: null,
    corte: { modo: 'CON_APROBACION', facturasVencidas: 2, diasGracia: 3 },
  },
  contratoServicioInternet: null,
  saldoCliente: { saldoPendiente: 400, totalPagos: 1000, ultimoPago: '2026-10-05T12:00:00.000Z' },
  ticketSoporte: [],
  facturaInternet: [],
  clienteServicio: [],
};

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const token = (rol: RolUsuario) =>
  `${b64({ alg: 'none' })}.${b64({ sub: 1, nombre: 'Luis', correo: 'luis@nova.gt', rol, activo: true, empresaId: 1, exp: Math.floor(Date.now() / 1000) + 3600 })}.x`;

describe('datos de la ficha', () => {
  it('arma el nombre, las coordenadas, la zona y la red', () => {
    expect(nombreFicha(FICHA)).toBe('Ana Pérez');
    expect(nombreFicha({ nombre: 'Ana', apellidos: '' })).toBe('Ana');
    expect(ubicacionTexto(FICHA)).toBe('14.63, -90.5');
    expect(ubicacionTexto({ ...FICHA, ubicacion: null })).toBeNull();
    expect(datosZona(FICHA).find((d) => d.label === 'Corte')?.value).toBe('Con aprobación (2 facturas vencidas · 3 días de gracia)');
    expect(datosRed(FICHA).find((d) => d.label === 'IP')?.value).toBe('10.0.0.7');
    expect(datosRed({ ...FICHA, IP: null }).find((d) => d.label === 'IP')?.value).toBeUndefined();
  });
});

describe('Ficha del cliente', () => {
  let http: HttpTestingController;

  const abrir = async (url: string, rol = RolUsuario.SUPER_ADMIN) => {
    TestBed.inject(AuthStore).setSession({ access_token: token(rol), refresh_token: 'r1', expires_in: 1200 });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  };
  const responder = async (harness: RouterTestingHarness, ficha: ClienteFicha = FICHA) => {
    http.expectOne('/api/internet-customer/get-customer-details/7').flush(ficha);
    await harness.fixture.whenStable();
    harness.fixture.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  };

  beforeEach(() => {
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
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('muestra el resumen del cliente, su estado y lo que debe', async () => {
    const el = await responder(await abrir('/clientes/7'));
    expect(el.textContent).toContain('Ana Pérez');
    expect(el.textContent).toContain('Moroso');
    expect(el.textContent).toMatch(/Q\s*400\.00/);
    expect(el.textContent).toContain('Mixco');
    expect(el.textContent).toContain('Hogar 10');
  });

  it('avisa si el cliente está eliminado o excluido del corte', async () => {
    const harness = await abrir('/clientes/7');
    const el = await responder(harness, {
      ...FICHA,
      eliminadoEn: '2026-11-01T12:00:00.000Z',
      exclusionCorte: { excluido: true, motivo: 'Convenio de pago', excluidoPorId: 1, excluidoEn: null },
    });
    expect(el.textContent).toContain('fue eliminado');
    expect(el.textContent).toContain('Excluido del corte por mora: Convenio de pago');
  });

  it('en «Servicio y red» la contraseña del Wi-Fi está oculta hasta pulsar el ojo', async () => {
    const harness = await abrir('/clientes/7?tab=red');
    const el = await responder(harness);
    expect(el.textContent).toContain('10.0.0.7');
    expect(el.textContent).not.toContain('secreta-123');
    (el.querySelector('button[aria-label="Mostrar"]') as HTMLButtonElement).click();
    harness.fixture.detectChanges();
    await harness.fixture.whenStable();
    expect(el.textContent).toContain('secreta-123');
  });

  it('cambia la IP con un PATCH que lleva el cliente y los tres datos', async () => {
    const harness = await abrir('/clientes/7?tab=red');
    const el = await responder(harness);
    const abrirDialogo = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Cambiar IP')) as HTMLButtonElement;
    abrirDialogo.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const ip = document.querySelector('#ip-direccion') as HTMLInputElement;
    ip.value = '10.0.0.99';
    ip.dispatchEvent(new Event('input'));
    const form = document.querySelector('form[novalidate]') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve));

    const req = http.expectOne((r) => r.method === 'PATCH' && r.url === '/api/customer-network-config/update-ip-mk');
    expect(req.request.body).toEqual({ clienteId: 7, direccionIp: '10.0.0.99', gateway: '10.0.0.1', mascara: '255.255.255.0' });
    req.flush({});
  });

  it('una IP mal escrita no se envía', async () => {
    const harness = await abrir('/clientes/7?tab=red');
    const el = await responder(harness);
    ([...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Cambiar IP')) as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const ip = document.querySelector('#ip-direccion') as HTMLInputElement;
    ip.value = '10.0.0';
    ip.dispatchEvent(new Event('input'));
    (document.querySelector('form[novalidate]') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve));

    expect(http.match((r) => r.method === 'PATCH')).toHaveLength(0);
    expect(document.body.textContent).toContain('Escribe una dirección como');
  });

  it('un cliente eliminado no ofrece cambiar la IP', async () => {
    const el = await responder(await abrir('/clientes/7?tab=red'), { ...FICHA, eliminadoEn: '2026-11-01T12:00:00.000Z' });
    expect([...el.querySelectorAll('button')].some((b) => b.textContent?.includes('Cambiar IP'))).toBe(false);
  });
});
