import type { AppStatusStyle } from '@nova/app';

export const ESTADOS_RUTA = ['ACTIVO', 'ASIGNADA', 'EN_CURSO', 'CERRADO', 'CANCELADO'] as const;
export type EstadoRuta = (typeof ESTADOS_RUTA)[number];

export const ESTADO_RUTA: Record<EstadoRuta, AppStatusStyle> = {
  ACTIVO: { label: 'Activa', tone: 'success' },
  ASIGNADA: { label: 'Asignada', tone: 'info' },
  EN_CURSO: { label: 'En curso', tone: 'info' },
  CERRADO: { label: 'Cerrada', tone: 'neutral' },
  CANCELADO: { label: 'Cancelada', tone: 'neutral' },
};
