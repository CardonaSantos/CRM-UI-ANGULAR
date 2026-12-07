import { inject } from '@angular/core';
import { injectMutation } from '@tanstack/angular-query';
import { downloadBlob, toDayString } from '@nova/shared/util';
import { lastValueFrom, type Observable } from 'rxjs';
import { ReportesApi } from './reportes.api';
import type {
  ReporteClientesQuery,
  ReporteCobranzaBody,
  ReporteFacturacionQuery,
  ReporteTicketsDiarioBody,
  ReporteTicketsQuery,
} from './reportes.models';

/** Pide el libro y lo descarga; el botón usa `isPending` como `[loading]`. */
function descarga<T>(nombre: string, llamada: (api: ReportesApi, arg: T) => Observable<Blob>) {
  const api = inject(ReportesApi);
  return injectMutation(() => ({
    mutationFn: (arg: T) => lastValueFrom(llamada(api, arg)),
    onSuccess: (libro: Blob) => downloadBlob(libro, `${nombre}_${toDayString(new Date())}.xlsx`),
  }));
}

export const injectReporteClientes = () => descarga<ReporteClientesQuery>('reporte_clientes', (api, q) => api.clientes(q));
export const injectReporteFacturacion = () => descarga<ReporteFacturacionQuery>('reporte_facturacion', (api, q) => api.facturacion(q));
export const injectReporteTickets = () => descarga<ReporteTicketsQuery>('reporte_tickets', (api, q) => api.tickets(q));
export const injectReporteCobranza = () => descarga<ReporteCobranzaBody>('reporte_cobranza', (api, b) => api.cobranza(b));
export const injectReporteTicketsDiario = () => descarga<ReporteTicketsDiarioBody>('reporte_tickets_diario', (api, b) => api.ticketsDiario(b));
