import type { HomologacionOpcion, PlanOpcion } from '@nova/core/catalogs';
import type { Reconexion } from '../data-access/operaciones.models';

/** Solo los planes activos con perfil en el router de la cuenta. El actual vuelve a aplicar su perfil. */
export function opcionesDePlan(planes: readonly PlanOpcion[], homologaciones: readonly HomologacionOpcion[], routerId: number, planActualId: number | null) {
  return planes.flatMap((plan) => {
    const perfil = homologaciones.find((h) => h.mikrotikRouterId === routerId && h.servicioInternetId === plan.id);
    if (!perfil || plan.estado !== 'ACTIVO') return [];
    const nombre = [plan.nombre, plan.velocidad].filter(Boolean).join(' · ');
    return [{ value: plan.id, label: plan.id === planActualId ? `${nombre} (actual)` : nombre, description: `Perfil ${perfil.codigoPerfil}` }];
  });
}

/** Qué avisar cuando el plan quedó cambiado; sin valor, la sesión nueva se comprobó. */
export const AVISO_RECONEXION: Record<Exclude<Reconexion, 'CONFIRMADA'>, string> = {
  SIN_SESION: 'El cliente no estaba conectado: tomará el plan cuando se conecte.',
  PENDIENTE: 'No se pudo cerrar su sesión: tomará el plan cuando vuelva a conectarse.',
  NO_CONFIRMADA: 'No se pudo comprobar que volviera a conectarse. Revisa su conexión.',
};
