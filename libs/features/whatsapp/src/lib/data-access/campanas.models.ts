import type { EstadoCliente, EstadoCobranza } from '@nova/core/catalogs';

export const ESTADOS_CAMPANIA = [
  'EN_CURSO',
  'COMPLETADA',
  'INTERRUMPIDA',
] as const;
export type EstadoCampania = (typeof ESTADOS_CAMPANIA)[number];

export interface Campania {
  id: number;
  plantilla: string;
  idioma: string;
  imagenUrl: string | null;
  estado: EstadoCampania;
  creadaEn: string;
  finalizadaEn: string | null;
  creadaPor: { id: number; nombre: string } | null;
  totales: {
    total: number;
    pendientes: number;
    enviados: number;
    fallidos: number;
    omitidos: number;
    sinConfirmar: number;
  };
}

export interface NuevaCampania {
  plantilla: string;
  idioma: string;
  clienteIds: number[];
  imagenUrl?: string;
}

/** Máximo de clientes por campaña y de caracteres de la dirección de la imagen. */
export const LIMITES_CAMPANIA = { clientes: 2000, imagenUrl: 2000 } as const;

export interface DestinatariosQuery {
  nombre?: string;
  zonaId?: number;
  departamentoId?: number;
  municipioId?: number;
  sectorId?: number;
  estado?: EstadoCliente;
  estadoCobranza?: EstadoCobranza;
  /** Cantidad exacta de facturas con deuda. */
  facturasPendientes?: number;
}

/** La ruta devuelve todos los que coinciden, sin paginar. */
export interface Destinatario {
  id: number;
  nombre: string;
  apellidos: string | null;
  facturasPendientes: number;
  estadoCliente: string;
  estadoCobranza: string;
  telefono: string | null;
  telefonoReferencia: string | null;
}

/** Precio aproximado por mensaje; `null` sin configurar en el servidor. */
export interface TarifasCampania {
  moneda: string;
  marketing: number | null;
  servicio: number | null;
}
