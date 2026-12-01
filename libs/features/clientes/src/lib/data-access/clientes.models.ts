import type { AppStatusStyle } from '@nova/app';
import type { ListQuery, Referencia } from '@nova/shared/models';

/** Estado operativo del cliente: lo definen PPPoE, las desinstalaciones y el ajuste manual. */
export const ESTADOS_CLIENTE = ['ACTIVO', 'SUSPENDIDO', 'DESINSTALADO', 'PENDIENTE_ACTIVO', 'EN_INSTALACION'] as const;
export type EstadoCliente = (typeof ESTADOS_CLIENTE)[number];

/** Cobranza: la calcula el servidor a partir de las facturas. */
export const ESTADOS_COBRANZA = ['AL_DIA', 'PAGO_PENDIENTE', 'ATRASADO', 'MOROSO'] as const;
export type EstadoCobranza = (typeof ESTADOS_COBRANZA)[number];

export const ESTADO_CLIENTE: Record<EstadoCliente, AppStatusStyle> = {
  ACTIVO: { label: 'Activo', tone: 'success' },
  SUSPENDIDO: { label: 'Suspendido', tone: 'danger' },
  DESINSTALADO: { label: 'Desinstalado', tone: 'neutral' },
  PENDIENTE_ACTIVO: { label: 'Pendiente de activar', tone: 'warning' },
  EN_INSTALACION: { label: 'En instalación', tone: 'info' },
};

export const ESTADO_COBRANZA: Record<EstadoCobranza, AppStatusStyle> = {
  AL_DIA: { label: 'Al día', tone: 'success' },
  PAGO_PENDIENTE: { label: 'Pago pendiente', tone: 'warning' },
  ATRASADO: { label: 'Atrasado', tone: 'warning' },
  MOROSO: { label: 'Moroso', tone: 'danger' },
};

export const CLASIFICACIONES_CREDITO = ['CONFIABLE', 'RIESGO_MEDIO', 'RIESGO_ALTO', 'NO_APROBABLE'] as const;
export type ClasificacionCredito = (typeof CLASIFICACIONES_CREDITO)[number];

export const CLASIFICACION_CREDITO: Record<ClasificacionCredito, AppStatusStyle> = {
  CONFIABLE: { label: 'Confiable', tone: 'success' },
  RIESGO_MEDIO: { label: 'Riesgo medio', tone: 'warning' },
  RIESGO_ALTO: { label: 'Riesgo alto', tone: 'danger' },
  NO_APROBABLE: { label: 'No aprobable', tone: 'danger' },
};

export const MODOS_CORTE = ['DESACTIVADO', 'SOLO_LISTA', 'CON_APROBACION', 'AUTOMATICO'] as const;
export type ModoCorte = (typeof MODOS_CORTE)[number];

export const MODO_CORTE: Record<ModoCorte, AppStatusStyle> = {
  DESACTIVADO: { label: 'Sin corte', tone: 'neutral' },
  SOLO_LISTA: { label: 'Solo lista', tone: 'info' },
  CON_APROBACION: { label: 'Con aprobación', tone: 'warning' },
  AUTOMATICO: { label: 'Automático', tone: 'danger' },
};

/** Estado de la cuenta PPPoE tal como lo guarda el servidor. */
export const ESTADO_PPPOE: Record<string, AppStatusStyle> = {
  PENDIENTE_CREACION: { label: 'Por crear', tone: 'warning' },
  EN_INSTALACION: { label: 'En instalación', tone: 'info' },
  PENDIENTE_ACTIVACION: { label: 'Por activar', tone: 'warning' },
  EN_ACTIVACION: { label: 'Activando', tone: 'info' },
  ACTIVA: { label: 'Activa', tone: 'success' },
  EN_SUSPENSION: { label: 'Suspendiendo', tone: 'warning' },
  SUSPENDIDA: { label: 'Suspendida', tone: 'danger' },
  EN_DESINSTALACION: { label: 'Desinstalando', tone: 'warning' },
};

export const CUENTA_PPPOE = ['CON_CUENTA', 'SIN_CUENTA'] as const;
export type CuentaPppoe = (typeof CUENTA_PPPOE)[number];

export interface ZonaCliente extends Referencia {
  diaPago: number;
  diaGeneracionFactura: number;
  diaCorte: number | null;
  corte: {
    modo: ModoCorte;
    facturasVencidas: number | null;
    diasGracia: number | null;
  };
}

export interface Cliente {
  id: number;
  nombreCompleto: string;
  estadoCliente: EstadoCliente;
  estadoCobranza: EstadoCobranza;
  telefono: string | null;
  dpi: string | null;
  direccion: string | null;
  creadoEn: string;
  actualizadoEn: string;
  departamento: Referencia | null;
  municipio: Referencia | null;
  sector: Referencia | null;
  facturacionZona: ZonaCliente | null;
  direccionIp: string | null;
  asesor: Referencia | null;
  router: Referencia | null;
  excluidoDelCorte: boolean;
  cuentaPppoe: { usuario: string; estado: string } | null;
  saldoPendiente: number;
  facturasPendientes: number;
  servicioInternet: {
    id: number;
    nombre: string;
    velocidad: string | null;
    precio: number;
    estado: string;
  } | null;
  clasificacionCredito: {
    puntualidadPct: number;
    promedioAtraso: number;
    medianaAtraso: number;
    rachaActual: number;
    score: number;
    clasificacion: ClasificacionCredito;
  };
}

/** Cartera completa del servidor, sin los filtros de la tabla. */
export interface ResumenCartera {
  activos: number;
  pagoPendiente: number;
  atrasados: number;
  morosos: number;
}

export interface ClientesPagina {
  data: Cliente[];
  meta: { total: number; page: number; limit: number; totalPages: number };
  resumen: ResumenCartera;
}

/** Filtros de la lista: el servidor no ordena por columna, solo `sortDir`. */
export interface ClientesQuery extends Omit<ListQuery, 'sortBy'> {
  departamentoId?: number | null;
  municipioId?: number | null;
  sectorId?: number | null;
  zonaId?: number | null;
  servicioInternetId?: number | null;
  routerId?: number | null;
  asesorId?: number | null;
  estado?: EstadoCliente | null;
  estadoCobranza?: EstadoCobranza | null;
  conSaldo?: boolean | null;
  excluidoCorte?: boolean | null;
  pppoe?: CuentaPppoe | null;
}

export interface ExclusionCorte {
  clienteId: number;
  excluido: boolean;
  motivo: string | null;
  excluidoPorId: number | null;
  excluidoEn: string | null;
}

export interface EliminarClienteBody {
  motivo?: string;
  comentario?: string;
}
