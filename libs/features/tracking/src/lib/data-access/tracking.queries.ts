import { inject } from '@angular/core';
import { injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { TrackingApi } from './tracking.api';
import type { JornadasQuery, PuntosQuery } from './tracking.models';

export const trackingKeys = {
  all: ['tracking'] as const,
  jornadas: (query: JornadasQuery) =>
    [...trackingKeys.all, 'jornadas', query] as const,
  jornada: (id: number) => [...trackingKeys.all, 'jornada', id] as const,
  puntos: (id: number, query: PuntosQuery) =>
    [...trackingKeys.all, 'puntos', id, query] as const,
};

export function injectJornadas(query: () => JornadasQuery) {
  const api = inject(TrackingApi);
  return injectQuery(() => ({
    queryKey: trackingKeys.jornadas(query()),
    queryFn: () => lastValueFrom(api.jornadas(query())),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
  }));
}

export function injectJornada(id: () => number) {
  const api = inject(TrackingApi);
  return injectQuery(() => ({
    queryKey: trackingKeys.jornada(id()),
    queryFn: () => lastValueFrom(api.jornada(id())),
    refetchOnWindowFocus: true,
  }));
}

/** Se piden al abrir la pestaña, no con la jornada. */
export function injectPuntos(id: () => number, query: () => PuntosQuery) {
  const api = inject(TrackingApi);
  return injectQuery(() => ({
    queryKey: trackingKeys.puntos(id(), query()),
    queryFn: () => lastValueFrom(api.puntos(id(), query())),
    placeholderData: keepPreviousData,
  }));
}
