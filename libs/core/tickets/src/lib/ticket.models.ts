import type { EstadoTicket, ListQuery, PrioridadTicket, Referencia } from '@nova/shared/models';

export type BandejaTicket = 'ACTIVOS' | 'ABIERTOS' | 'EN_PROCESO' | 'EN_REVISION' | 'RESUELTOS' | 'CANCELADOS' | 'TODOS';
export type OrdenTicket = 'apertura' | 'resolucion' | 'prioridad' | 'actividad';

/** Fila de `GET /ticket-soporte`. */
export interface Ticket {
  id: number;
  titulo: string | null;
  descripcion: string | null;
  estado: EstadoTicket;
  prioridad: PrioridadTicket;
  fijado: boolean;
  cliente: {
    id: number;
    nombre: string;
    telefono: string | null;
    direccion: string | null;
    sector: Referencia | null;
    ubicacion: { latitud: number; longitud: number } | null;
  } | null;
  tecnico: Referencia | null;
  apoyos: Referencia[];
  etiquetas: Referencia[];
  creadoPor: Referencia | null;
  abiertoEn: string;
  cerradoEn: string | null;
  ultimaActividadEn: string;
  totalComentarios: number;
  totalImagenes: number;
}

export interface TicketsQuery extends ListQuery<OrdenTicket> {
  bandeja?: BandejaTicket;
  tecnicoIds?: number[];
  sinTecnico?: boolean;
  sectorIds?: number[];
  etiquetaIds?: number[];
  prioridades?: PrioridadTicket[];
  clienteId?: number;
  creadoPorId?: number;
  creadoPorMi?: boolean;
  asignadosAMi?: boolean;
  fechaDe?: 'APERTURA' | 'RESOLUCION';
  desde?: string;
  hasta?: string;
}

export interface MetricaTecnico {
  tecnico: Referencia & { activo: boolean };
  totalTickets: number;
  resueltos: number;
  pendientes: number;
  tasaResolucion: number;
  horasPromedio: number | null;
  resueltosPorDia: number;
  proyeccion: number;
}

/** `GET /ticket-metrica/resumen`. */
export interface ResumenMetricasTickets {
  mes: string;
  desde: string;
  hasta: string;
  diasTotales: number;
  diasTranscurridos: number;
  resueltosDelMes: number;
  ahora: { activos: number; enProceso: number; resueltosHoy: number; asignadosHoy: number };
  tecnicos: MetricaTecnico[];
}
