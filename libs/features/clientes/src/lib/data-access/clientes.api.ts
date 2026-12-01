import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type { ClientesPagina, ClientesQuery, EliminarClienteBody, ExclusionCorte } from './clientes.models';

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
}
