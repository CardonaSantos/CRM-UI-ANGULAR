import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { map } from 'rxjs';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  ActividadTicket,
  ClienteBody,
  ClienteCambios,
  BitacoraQuery,
  ComunicacionCliente,
  HistorialCliente,
  ClienteEdicion,
  ClienteFicha,
  FacturaGenerada,
  GenerarFacturasBody,
  ClienteGuardado,
  ClientesPagina,
  ClientesQuery,
  ContactoCliente,
  ContactoDatos,
  EliminarClienteBody,
  ExclusionCorte,
} from './clientes.models';

@Injectable({ providedIn: 'root' })
export class ClientesApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly url = `${this.base}/internet-customer`;
  private readonly facturas = `${this.base}/facturacion`;

  listar(query: ClientesQuery) {
    return this.http.get<ClientesPagina>(`${this.url}/customer-to-table`, {
      params: toHttpParams(query),
    });
  }

  excluirDelCorte(id: number, motivo: string) {
    return this.http.post<ExclusionCorte>(`${this.url}/${id}/exclusion-corte`, {
      motivo,
    });
  }

  incluirEnElCorte(id: number) {
    return this.http.delete<ExclusionCorte>(`${this.url}/${id}/exclusion-corte`);
  }

  eliminar(id: number, body: EliminarClienteBody) {
    return this.http.delete<{ clienteId: number; eliminadoEn: string }>(`${this.url}/delete-one-customer/${id}`, { body });
  }

  ficha(id: number) {
    return this.http.get<ClienteFicha>(`${this.url}/get-customer-details/${id}`);
  }

  /** Siempre una lista: un solo mes responde una factura y un rango, varias. */
  generarFacturas({ clienteId, anio, mes, mesFin }: GenerarFacturasBody) {
    if (mesFin === undefined || mesFin === mes) {
      return this.http
        .post<FacturaGenerada>(`${this.facturas}/generate-factura-internet`, { clienteId, anio, mes })
        .pipe(map((factura) => [factura]));
    }
    return this.http.post<FacturaGenerada[]>(`${this.facturas}/generate-factura-internet-multiple`, {
      clienteId,
      anio,
      mesInicio: mes,
      mesFin,
    });
  }

  historial(id: number, query: BitacoraQuery) {
    return this.http.get<Paginated<HistorialCliente>>(`${this.url}/${id}/historial-estado`, { params: toHttpParams(query) });
  }

  /** Toda la vida de un ticket: cambios y comentarios, del más antiguo al más reciente. */
  actividadTicket(ticketId: number) {
    return this.http.get<Paginated<ActividadTicket>>(`${this.base}/ticket-soporte/${ticketId}/actividad`, {
      params: toHttpParams({ page: 1, limit: 100, sortDir: 'asc' }),
    });
  }

  comunicaciones(id: number, query: BitacoraQuery) {
    return this.http.get<Paginated<ComunicacionCliente>>(`${this.url}/${id}/comunicaciones`, { params: toHttpParams(query) });
  }

  paraEditar(id: number) {
    return this.http.get<ClienteEdicion>(`${this.url}/get-customer-to-edit/${id}`);
  }

  crear(body: ClienteBody) {
    return this.http.post<ClienteGuardado>(`${this.url}/create-new-customer`, body);
  }

  actualizar(id: number, cambios: ClienteCambios & { nombre: string }) {
    return this.http.patch<ClienteGuardado>(`${this.url}/update-customer/${id}`, cambios);
  }

  agregarContacto(id: number, contacto: ContactoDatos) {
    return this.http.post<ContactoCliente>(`${this.url}/${id}/contactos`, contacto);
  }

  actualizarContacto(id: number, contactoId: number, cambios: Partial<ContactoDatos>) {
    return this.http.patch<ContactoCliente>(`${this.url}/${id}/contactos/${contactoId}`, cambios);
  }

  quitarContacto(id: number, contactoId: number) {
    return this.http.delete<void>(`${this.url}/${id}/contactos/${contactoId}`);
  }
}
