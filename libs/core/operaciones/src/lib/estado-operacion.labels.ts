import type { AppStatusStyle } from '@nova/app';

export const ESTADOS_INSTALACION = ['PROGRAMADA', 'REPROGRAMADA', 'EN_PROCESO', 'COMPLETADA', 'CANCELADA', 'FALLIDA'] as const;
export type EstadoInstalacion = (typeof ESTADOS_INSTALACION)[number];

export const ESTADO_INSTALACION: Record<EstadoInstalacion, AppStatusStyle> = {
  PROGRAMADA: { label: 'Programada', tone: 'warning' },
  REPROGRAMADA: { label: 'Reprogramada', tone: 'warning' },
  EN_PROCESO: { label: 'En proceso', tone: 'info' },
  COMPLETADA: { label: 'Completada', tone: 'success' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
  FALLIDA: { label: 'Fallida', tone: 'danger' },
};

export const ESTADOS_DESINSTALACION = ['PROGRAMADA', 'EN_PROCESO', 'COMPLETADA', 'CANCELADA', 'FALLIDA'] as const;
export type EstadoDesinstalacion = (typeof ESTADOS_DESINSTALACION)[number];

export const ESTADO_DESINSTALACION: Record<EstadoDesinstalacion, AppStatusStyle> = {
  PROGRAMADA: { label: 'Programada', tone: 'warning' },
  EN_PROCESO: { label: 'En proceso', tone: 'info' },
  COMPLETADA: { label: 'Completada', tone: 'success' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
  FALLIDA: { label: 'Fallida', tone: 'danger' },
};
