import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  FiltrosHistorial,
  HistorialQuery,
  PeriodoHistorial,
  RegistroHistorial,
  ResumenHistorial,
  TipoHistorial,
} from './historial.models';
import type { SesionDeUsuario } from './usuarios.models';

/** `/usuarios/:id/historial` y las sesiones de otra cuenta. */
@Injectable({ providedIn: 'root' })
export class HistorialApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${inject(API_BASE_URL)}/usuarios`;

  resumen(id: number, periodo: PeriodoHistorial) {
    return this.http.get<ResumenHistorial>(`${this.base}/${id}/historial/resumen`, { params: toHttpParams(periodo) });
  }

  listar(id: number, tipo: TipoHistorial, query: HistorialQuery) {
    return this.http.get<Paginated<RegistroHistorial>>(`${this.base}/${id}/historial/${tipo}`, { params: toHttpParams(query) });
  }

  excel(id: number, tipo: TipoHistorial, filtros: FiltrosHistorial) {
    return this.http.get(`${this.base}/${id}/historial/${tipo}/excel`, { params: toHttpParams(filtros), responseType: 'blob' });
  }

  sesiones(id: number) {
    return this.http.get<SesionDeUsuario[]>(`${this.base}/${id}/sesiones`);
  }

  cerrarSesion(id: number, sesionId: string) {
    return this.http.delete<void>(`${this.base}/${id}/sesiones/${sesionId}`);
  }

  cerrarSesiones(id: number) {
    return this.http.post<{ revocadas: number }>(`${this.base}/${id}/sesiones/cerrar`, {});
  }
}
