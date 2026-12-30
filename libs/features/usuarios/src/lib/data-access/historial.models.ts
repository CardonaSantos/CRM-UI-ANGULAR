import type { ListQuery } from '@nova/shared/models';

/** Segmento de `/usuarios/:id/historial/:tipo`. */
export type TipoHistorial = 'tickets' | 'pagos' | 'facturas' | 'rutas' | 'instalaciones' | 'desinstalaciones';

export type Participacion = 'TECNICO' | 'APOYO' | 'CREADOR' | 'ASESOR' | 'COMPLETADOR' | 'SOLICITANTE' | 'EJECUTOR';

export const PARTICIPACION: Record<Participacion, string> = {
  TECNICO: 'Técnico',
  APOYO: 'Apoyo',
  CREADOR: 'Lo registró',
  ASESOR: 'Asesor',
  COMPLETADOR: 'Lo completó',
  SOLICITANTE: 'Lo solicitó',
  EJECUTOR: 'Lo ejecutó',
};

export interface RegistroHistorial {
  id: number;
  /** Lo que se abre al pulsar (en un pago, su factura). */
  destinoId: number;
  fecha: string;
  fechaFin: string | null;
  referencia: string;
  detalle: string | null;
  cliente: { id: number; nombre: string } | null;
  estado: string | null;
  monto: number | null;
  participacion: Participacion[];
}

export interface ResumenHistorial {
  ticketsResueltos: number;
  ticketsPendientes: number;
  ticketsCreados: number;
  pagos: { cantidad: number; monto: number };
  facturasCreadas: number;
  instalaciones: number;
  desinstalaciones: number;
  rutas: number;
}

export interface PeriodoHistorial {
  desde?: string | null;
  hasta?: string | null;
}

/** Filtros que viajan igual a la lista y al Excel. */
export interface FiltrosHistorial extends PeriodoHistorial {
  sortDir?: 'asc' | 'desc';
  participacion?: Participacion | null;
  resueltos?: boolean | null;
}

export interface HistorialQuery extends FiltrosHistorial, Pick<ListQuery, 'page' | 'limit'> {}
