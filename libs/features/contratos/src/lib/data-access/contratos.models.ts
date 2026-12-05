import type { ListQuery } from '@nova/shared/models';

export const PLANTILLA_ORDEN = ['nombre', 'creadoEn', 'actualizadoEn'] as const;
export type PlantillaOrden = (typeof PLANTILLA_ORDEN)[number];

export type PlantillasQuery = ListQuery<PlantillaOrden>;

export interface PlantillaResumen {
  id: number;
  nombre: string;
  creadoEn: string;
  /** Así la nombra la respuesta; para ordenar, el servidor pide `actualizadoEn`. */
  actualizadaEn: string;
}

export interface Plantilla extends PlantillaResumen {
  body: string;
}

export interface PlantillaBody {
  nombre: string;
  body: string;
}

export const NOMBRE_MAXIMO = 150;
export const TEXTO_MAXIMO = 100_000;
