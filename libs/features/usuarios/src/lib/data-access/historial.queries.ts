import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { downloadBlob, toDayString } from '@nova/shared/util';
import { lastValueFrom } from 'rxjs';
import { HistorialApi } from './historial.api';
import type { FiltrosHistorial, HistorialQuery, PeriodoHistorial, TipoHistorial } from './historial.models';
import { usuariosKeys } from './usuarios.queries';

export function injectResumenHistorial(id: () => number, periodo: () => PeriodoHistorial) {
  const api = inject(HistorialApi);
  return injectQuery(() => ({
    queryKey: ['usuarios', 'historial', id(), 'resumen', periodo()],
    queryFn: () => lastValueFrom(api.resumen(id(), periodo())),
    placeholderData: keepPreviousData,
  }));
}

export function injectHistorial(id: () => number, tipo: () => TipoHistorial, query: () => HistorialQuery) {
  const api = inject(HistorialApi);
  return injectQuery(() => ({
    queryKey: ['usuarios', 'historial', id(), tipo(), query()],
    queryFn: () => lastValueFrom(api.listar(id(), tipo(), query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectExportarHistorial() {
  const api = inject(HistorialApi);
  return injectMutation(() => ({
    mutationFn: ({ id, tipo, filtros }: { id: number; tipo: TipoHistorial; filtros: FiltrosHistorial }) =>
      lastValueFrom(api.excel(id, tipo, filtros)),
    onSuccess: (libro: Blob, { id, tipo }) => downloadBlob(libro, `${tipo}_usuario_${id}_${toDayString(new Date())}.xlsx`),
  }));
}

// ── Sesiones de otra cuenta ─────────────────────────────────────────────────

export function injectSesionesDeUsuario(id: () => number) {
  const api = inject(HistorialApi);
  return injectQuery(() => ({
    queryKey: [...usuariosKeys.detalle(id()), 'sesiones'],
    queryFn: () => lastValueFrom(api.sesiones(id())),
  }));
}

export function injectCerrarSesionDeUsuario() {
  const api = inject(HistorialApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: ({ id, sesionId }: { id: number; sesionId: string }) => lastValueFrom(api.cerrarSesion(id, sesionId)),
    onSettled: () => client.invalidateQueries({ queryKey: usuariosKeys.todas }),
  }));
}

export function injectCerrarSesionesDeUsuario() {
  const api = inject(HistorialApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (id: number) => lastValueFrom(api.cerrarSesiones(id)),
    onSettled: () => client.invalidateQueries({ queryKey: usuariosKeys.todas }),
  }));
}
