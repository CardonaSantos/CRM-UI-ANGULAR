import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type {
  ClienteBody,
  ClienteCambios,
  ClienteEdicion,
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
  private readonly url = `${inject(API_BASE_URL)}/internet-customer`;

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
