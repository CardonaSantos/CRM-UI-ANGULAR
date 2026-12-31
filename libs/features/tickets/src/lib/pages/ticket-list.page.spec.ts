import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS } from '@nova/app';
import { Authorization } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import { REALTIME_SOCKET_FACTORY } from '@nova/core/realtime';
import { TICKET_VACIO, avisoWhatsapp, ticketBody } from '../ui/ticket-form';
import { bandejaOpciones, consultaContadores, consultaTickets } from '../ui/ticket-lista';
import { TicketListPage } from './ticket-list.page';

@Component({ template: '' })
class Vacia {}

describe('Lista de tickets', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'tickets', component: TicketListPage },
          { path: 'tickets/tecnico', component: TicketListPage, data: { tecnico: true } },
          { path: '**', component: Vacia },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
        { provide: Authorization, useValue: { can: () => true } },
        { provide: REALTIME_SOCKET_FACTORY, useValue: () => new Promise(() => undefined) },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function abrir(url: string) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  }

  const urls = () => http.match(() => true).map((r) => r.request.urlWithParams);

  it('abre en activos y cuenta las bandejas; los clientes no se piden hasta crear', async () => {
    await abrir('/tickets');
    const pedidas = urls();
    expect(pedidas).toContain('/api/ticket-soporte?bandeja=ACTIVOS&page=1&limit=10');
    expect(pedidas).toContain('/api/ticket-soporte/contadores');
    expect(pedidas).toContain('/api/ticket-soporte/opciones-filtro');
    expect(pedidas.some((u) => u.includes('get-customers-to-ticket'))).toBe(false);
  });

  it('los filtros de la URL viajan a la lista y a los contadores; un orden inventado no', async () => {
    await abrir('/tickets?bandeja=RESUELTOS&prioridades=ALTA&prioridades=URGENTE&sinTecnico=true&sortBy=titulo&sortDir=asc');
    const pedidas = urls();
    expect(pedidas).toContain('/api/ticket-soporte?bandeja=RESUELTOS&sinTecnico=true&prioridades=ALTA&prioridades=URGENTE&page=1&limit=10');
    expect(pedidas).toContain('/api/ticket-soporte/contadores?sinTecnico=true&prioridades=ALTA&prioridades=URGENTE');
  });

  it('sin ?ver no pide ningún ticket; con él abre la vista rápida sin salir de la lista', async () => {
    const harness = await abrir('/tickets');
    expect(urls().some((u) => /ticket-soporte\/\d/.test(u))).toBe(false);

    await harness.navigateByUrl('/tickets?ver=7');
    harness.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const pedidas = urls();
    expect(pedidas).toContain('/api/ticket-soporte/7');
    expect(pedidas.some((u) => u.startsWith('/api/ticket-soporte/7/actividad'))).toBe(true);
    expect(harness.routeNativeElement?.querySelector('nv-ticket-vista')).not.toBeNull();
  });

  it('el título y el número llevan a la página; el resto de la fila, a la vista rápida', async () => {
    const harness = await abrir('/tickets');
    const ticket = { id: 7, titulo: 'Sin señal', estado: 'ABIERTA', prioridad: 'MEDIA', cliente: null, tecnico: null, apoyos: [], etiquetas: [], abiertoEn: '2026-12-31T10:00:00.000Z', ultimaActividadEn: '2026-12-31T10:00:00.000Z', cerradoEn: null };
    http.expectOne('/api/ticket-soporte?bandeja=ACTIVOS&page=1&limit=10').flush({ data: [ticket], meta: { total: 1, page: 1, limit: 10, totalPages: 1 } });
    await new Promise((resolve) => setTimeout(resolve, 50));
    harness.detectChanges();
    const el = harness.routeNativeElement as HTMLElement;
    const enlaces = [...el.querySelectorAll('nv-ticket-celda-titulo a')];
    expect(enlaces.map((a) => a.getAttribute('href'))).toEqual(['/tickets/7', '/tickets/7']);

    const router = TestBed.inject(Router);
    (el.querySelector('tbody tr td:last-child') as HTMLElement).click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(router.url).toBe('/tickets?ver=7');

    (enlaces[0] as HTMLElement).click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(router.url).toBe('/tickets/7');
  });

  it('el técnico no puede crear desde su lista', async () => {
    const harness = await abrir('/tickets/tecnico');
    expect(harness.routeNativeElement?.textContent).not.toContain('Nuevo ticket');
    expect(harness.routeNativeElement?.querySelector('nv-ticket-alta')).toBeNull();
  });

  it('la consulta solo ordena por lo que el servidor admite', () => {
    const base = { bandeja: 'TODOS', page: 2, limit: 25, search: 'x', sortDir: 'desc' as const };
    const valores = { ...base, sortBy: 'prioridad' } as unknown as Parameters<typeof consultaTickets>[0];
    expect(consultaTickets(valores)).toMatchObject({ sortBy: 'prioridad', sortDir: 'desc' });
    expect(consultaContadores(consultaTickets(valores))).toEqual({ search: 'x' });
    expect(bandejaOpciones(undefined)[0].badge).toBeUndefined();
  });

  it('el alta envía solo lo llenado y no repite al principal entre los apoyos', () => {
    expect(ticketBody({ ...TICKET_VACIO, titulo: ' Sin señal ' })).toEqual({ titulo: 'Sin señal', prioridad: 'MEDIA' });
    expect(
      ticketBody({ ...TICKET_VACIO, titulo: 'a', clienteId: 4, tecnicoId: 2, apoyoIds: [2, 3], fijado: true, telefonoTemporal: ' 5555 1234 ' }),
    ).toEqual({ titulo: 'a', prioridad: 'MEDIA', clienteId: 4, tecnicoId: 2, apoyoIds: [3], fijado: true, telefonoTemporal: '5555 1234' });
  });

  it('avisa a quién le llegará el WhatsApp', () => {
    expect(avisoWhatsapp(TICKET_VACIO)).toBeNull();
    expect(avisoWhatsapp({ ...TICKET_VACIO, clienteId: 1 })).toContain('números del cliente que reciben mensajes');
    expect(avisoWhatsapp({ ...TICKET_VACIO, telefonoTemporal: '55551234' })).toContain('número extra');
  });
});
