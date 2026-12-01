import { inject } from '@angular/core';
import { injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import type { TicketsQuery } from './ticket.models';
import { TicketsApi } from './tickets.api';

export const ticketsKeys = {
  all: ['tickets'] as const,
  list: (query: TicketsQuery) => [...ticketsKeys.all, 'list', query] as const,
  resumenMetricas: (mes?: string) => [...ticketsKeys.all, 'metricas', mes ?? 'actual'] as const,
};

export function injectTicketsList(query: () => TicketsQuery) {
  const api = inject(TicketsApi);
  return injectQuery(() => ({
    queryKey: ticketsKeys.list(query()),
    queryFn: () => lastValueFrom(api.list(query())),
    placeholderData: keepPreviousData,
    // No todos los roles reciben el evento en vivo: se refresca al volver.
    refetchOnWindowFocus: true,
  }));
}

export function injectResumenMetricasTickets() {
  const api = inject(TicketsApi);
  return injectQuery(() => ({
    queryKey: ticketsKeys.resumenMetricas(),
    queryFn: () => lastValueFrom(api.resumenMetricas()),
    refetchOnWindowFocus: true,
  }));
}
