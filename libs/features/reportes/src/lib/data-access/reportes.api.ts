import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type {
  ReporteClientesQuery,
  ReporteCobranzaBody,
  ReporteFacturacionQuery,
  ReporteTicketsDiarioBody,
  ReporteTicketsQuery,
} from './reportes.models';

/** Todo es lectura: ninguno de estos reportes cambia datos. */
@Injectable({ providedIn: 'root' })
export class ReportesApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}`;

  clientes(query: ReporteClientesQuery) {
    return this.http.get(`${this.url}/excel-reports/clientes`, { params: toHttpParams(query), responseType: 'blob' });
  }

  facturacion(query: ReporteFacturacionQuery) {
    return this.http.get(`${this.url}/excel-reports/facturacion`, { params: toHttpParams(query), responseType: 'blob' });
  }

  tickets(query: ReporteTicketsQuery) {
    return this.http.get(`${this.url}/excel-reports/tickets`, { params: toHttpParams(query), responseType: 'blob' });
  }

  cobranza(body: ReporteCobranzaBody) {
    return this.http.post(`${this.url}/generate-reports/cobranza`, body, { responseType: 'blob' });
  }

  ticketsDiario(body: ReporteTicketsDiarioBody) {
    return this.http.post(`${this.url}/generate-reports/tickets/diario`, body, { responseType: 'blob' });
  }
}
