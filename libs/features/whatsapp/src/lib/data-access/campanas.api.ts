import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, skipErrorToast } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type {
  Campania,
  Destinatario,
  DestinatariosQuery,
  NuevaCampania,
  TarifasCampania,
} from './campanas.models';

@Injectable({ providedIn: 'root' })
export class CampanasApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly url = `${this.base}/whatsapp-campaigns`;

  destinatarios(query: DestinatariosQuery) {
    return this.http.get<Destinatario[]>(
      `${this.base}/internet-customer/whatsapp-campaing`,
      { params: toHttpParams(query) },
    );
  }

  /** El costo es un extra: si falla, no se muestra y no se avisa. */
  tarifas() {
    return this.http.get<TarifasCampania>(`${this.url}/tarifas`, {
      context: skipErrorToast(),
    });
  }

  /** Responde al registrarla; el envío sigue en segundo plano. */
  enviar(body: NuevaCampania) {
    return this.http.post<Campania>(`${this.url}/send-massive-message`, body);
  }
}
