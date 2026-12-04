import type { AppStatusStyle } from '@nova/app';
import type { ListQuery, Paginated, Referencia } from '@nova/shared/models';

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

export const TIPOS_INSTALACION = ['NUEVA', 'REINSTALACION', 'TRASLADO', 'CAMBIO_EQUIPO', 'MIGRACION_PLAN', 'MIGRACION_TECNOLOGIA', 'OTRO'] as const;
export type TipoInstalacion = (typeof TIPOS_INSTALACION)[number];

export const TIPO_INSTALACION: Record<TipoInstalacion, string> = {
  NUEVA: 'Nueva',
  REINSTALACION: 'Reinstalación',
  TRASLADO: 'Traslado',
  CAMBIO_EQUIPO: 'Cambio de equipo',
  MIGRACION_PLAN: 'Cambio de plan',
  MIGRACION_TECNOLOGIA: 'Cambio de tecnología',
  OTRO: 'Otro',
};

export type RolTecnico = 'RESPONSABLE' | 'APOYO' | 'SUPERVISOR' | 'COBRADOR' | 'OTRO';

export const ROL_TECNICO: Record<RolTecnico, string> = {
  RESPONSABLE: 'Responsable',
  APOYO: 'Apoyo',
  SUPERVISOR: 'Supervisión',
  COBRADOR: 'Cobro',
  OTRO: 'Otro',
};

export const TIPOS_EVIDENCIA = ['ANTES', 'DESPUES', 'EQUIPO', 'ROUTER', 'ONU', 'ANTENA', 'CABLEADO', 'UBICACION', 'FIRMA', 'BOLETA', 'RECIBO', 'DOCUMENTO', 'OTRO'] as const;
export type TipoEvidencia = (typeof TIPOS_EVIDENCIA)[number];

export const TIPO_EVIDENCIA: Record<TipoEvidencia, string> = {
  ANTES: 'Antes',
  DESPUES: 'Después',
  EQUIPO: 'Equipo',
  ROUTER: 'Router',
  ONU: 'ONU',
  ANTENA: 'Antena',
  CABLEADO: 'Cableado',
  UBICACION: 'Ubicación',
  FIRMA: 'Firma',
  BOLETA: 'Boleta',
  RECIBO: 'Recibo',
  DOCUMENTO: 'Documento',
  OTRO: 'Otro',
};

export interface UsuarioInstalacion {
  id: number;
  nombre: string;
  telefono: string | null;
}

export interface ClienteInstalado {
  id: number;
  nombre: string;
  apellidos: string | null;
  telefono: string | null;
  dpi: string | null;
  direccion: string | null;
}

export interface PlanInstalado extends Referencia {
  velocidad: string | null;
  precio: number | string | null;
}

export interface CostosInstalacion {
  costoInstalacion: number;
  costoMateriales: number;
  costoManoObra: number;
  costoOtros: number;
  montoCobradoCliente: number;
  notas: string | null;
}

export interface Instalacion {
  id: number;
  tipo: TipoInstalacion;
  estado: EstadoInstalacion;
  fechaProgramada: string | null;
  fechaInicio: string | null;
  fechaFinalizacion: string | null;
  fechaCancelacion: string | null;
  fechaActivacionServicio: string | null;
  motivo: string | null;
  descripcion: string | null;
  observaciones: string | null;
  resultado: string | null;
  ubicacion: { direccion: string | null; referencia: string | null; latitud: number | null; longitud: number | null };
  costos: CostosInstalacion;
  creadoEn: string;
  cliente: ClienteInstalado;
  servicioInternet: PlanInstalado | null;
}

export interface InstalacionFila extends Instalacion {
  tecnicoResponsable: { tecnicoId: number | null; nombre: string } | null;
  conteos: { tecnicos: number; evidencias: number; equipos: number };
}

export interface TecnicoAsignado {
  id: number;
  tecnicoId: number | null;
  rol: RolTecnico;
  esResponsable: boolean;
  tiempoMinutos: number | null;
  observaciones: string | null;
  /** El nombre que tenía al asignarlo: queda si el usuario se elimina. */
  tecnicoNombreSnapshot: string | null;
  tecnico: UsuarioInstalacion | null;
}

export interface Evidencia {
  id: number;
  tipo: TipoEvidencia;
  descripcion: string | null;
  orden: number;
  creadoEn: string;
  media: { id: number; cdnUrl: string | null; key: string; mimeType: string | null; subidoPor: UsuarioInstalacion | null };
}

export interface Accion {
  habilitada: boolean;
  motivo: string | null;
}

export type AccionesInstalacion = Record<'editar' | 'reprogramar' | 'completar' | 'cancelar' | 'subirEvidencia' | 'revelarCredenciales' | 'reintentarPrealta', Accion>;

export interface InstalacionDetalle extends Instalacion {
  participantes: { asesor: UsuarioInstalacion | null; creadoPor: UsuarioInstalacion | null; completadoPor: UsuarioInstalacion | null };
  tecnicos: TecnicoAsignado[];
  evidencias: Evidencia[];
  ticket: { id: number; titulo: string | null; estado: string } | null;
  cuentaPppoe: { id: number } | null;
  acceso: { accesoInternetId: number; tecnologia: string; metodoAutenticacion: string; estado: string } | null;
  acciones: AccionesInstalacion;
}

export interface InstalacionesFiltros {
  tipo?: TipoInstalacion | null;
  tecnicoId?: number | null;
  /** Días `YYYY-MM-DD`: el servidor los toma completos, en Guatemala. */
  fechaProgramadaDesde?: string | null;
  fechaProgramadaHasta?: string | null;
  search?: string;
}

/** La lista no admite orden: siempre llega la más nueva primero. */
export interface InstalacionesQuery extends ListQuery, InstalacionesFiltros {
  estado?: EstadoInstalacion | null;
}

export type InstalacionesPagina = Paginated<InstalacionFila>;

export interface InstalacionesContadores {
  porEstado: Record<EstadoInstalacion, number>;
  total: number;
}

export interface Reprogramacion {
  /** Instante ISO. */
  fechaProgramada: string;
  motivo?: string;
}

export interface Cierre {
  resultado?: string;
  observaciones?: string;
}
