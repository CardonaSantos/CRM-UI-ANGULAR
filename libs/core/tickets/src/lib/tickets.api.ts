import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type { ResumenMetricasTickets, Ticket, TicketsQuery } from './ticket.models';

@Injectable({ providedIn: 'root' })
export class TicketsApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  list(query: TicketsQuery) {
    return this.http.get<Paginated<Ticket>>(`${this.base}/ticket-soporte`, { params: toHttpParams(query) });
  }

  /** `mes` es `YYYY-MM`; sin él, el mes en curso. */
  resumenMetricas(mes?: string) {
    return this.http.get<ResumenMetricasTickets>(`${this.base}/ticket-metrica/resumen`, {
      params: toHttpParams({ mes }),
    });
  }
}
