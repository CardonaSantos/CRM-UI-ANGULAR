import { inject } from '@angular/core';
import { injectQuery } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { OpcionesApi } from './opciones.api';

export const opcionesKeys = {
  all: ['opciones'] as const,
  zonas: () => [...opcionesKeys.all, 'zonas'] as const,
  sectores: (municipioId: number | null) => [...opcionesKeys.all, 'sectores', municipioId] as const,
  planes: () => [...opcionesKeys.all, 'planes'] as const,
  servicios: () => [...opcionesKeys.all, 'servicios'] as const,
  usuarios: () => [...opcionesKeys.all, 'usuarios'] as const,
  routers: () => [...opcionesKeys.all, 'routers'] as const,
};

/** Cambian poco: cinco minutos sin volver a pedirlos. */
const VIGENCIA = 5 * 60_000;

export function injectZonasOpciones() {
  const api = inject(OpcionesApi);
  return injectQuery(() => ({
    queryKey: opcionesKeys.zonas(),
    queryFn: () => lastValueFrom(api.zonas()),
    staleTime: VIGENCIA,
  }));
}

/** Con municipio, solo los sectores de ese municipio. */
export function injectSectoresOpciones(municipioId: () => number | null) {
  const api = inject(OpcionesApi);
  return injectQuery(() => ({
    queryKey: opcionesKeys.sectores(municipioId()),
    queryFn: () => lastValueFrom(api.sectores(municipioId())),
    staleTime: VIGENCIA,
  }));
}

export function injectServiciosOpciones() {
  const api = inject(OpcionesApi);
  return injectQuery(() => ({
    queryKey: opcionesKeys.servicios(),
    queryFn: () => lastValueFrom(api.servicios()),
    staleTime: VIGENCIA,
  }));
}

export function injectPlanesOpciones() {
  const api = inject(OpcionesApi);
  return injectQuery(() => ({
    queryKey: opcionesKeys.planes(),
    queryFn: () => lastValueFrom(api.planes()),
    staleTime: VIGENCIA,
  }));
}

export function injectUsuariosOpciones() {
  const api = inject(OpcionesApi);
  return injectQuery(() => ({
    queryKey: opcionesKeys.usuarios(),
    queryFn: () => lastValueFrom(api.usuarios()),
    staleTime: VIGENCIA,
  }));
}

export function injectRoutersOpciones() {
  const api = inject(OpcionesApi);
  return injectQuery(() => ({
    queryKey: opcionesKeys.routers(),
    queryFn: () => lastValueFrom(api.routers()),
    staleTime: VIGENCIA,
  }));
}
