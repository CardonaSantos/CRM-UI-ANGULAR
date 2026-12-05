import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  Plantilla,
  PlantillaBody,
  PlantillaResumen,
  PlantillasQuery,
} from './contratos.models';

@Injectable({ providedIn: 'root' })
export class PlantillasContratoApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/contrato-plantilla`;

  lista(query: PlantillasQuery) {
    return this.http.get<Paginated<PlantillaResumen>>(this.url, {
      params: toHttpParams(query),
    });
  }

  detalle(id: number) {
    return this.http.get<Plantilla>(`${this.url}/${id}`);
  }

  crear(body: PlantillaBody) {
    return this.http.post<Plantilla>(this.url, body);
  }

  editar(id: number, cambios: Partial<PlantillaBody>) {
    return this.http.patch<Plantilla>(`${this.url}/${id}`, cambios);
  }

  eliminar(id: number) {
    return this.http.delete<{ plantillaId: number }>(`${this.url}/${id}`);
  }
}
