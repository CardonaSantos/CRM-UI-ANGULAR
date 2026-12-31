/**
 * Reglas del corte por mora que la pantalla adelanta para explicarlas. Son
 * copia de `modo-corte.policy.ts` del servidor, que sigue siendo quien decide:
 * si cambian allá, se cambian aquí. Las plantillas de WhatsApp que exigen los
 * modos con aviso no se pueden saber desde la UI.
 */
import type { AppOption } from '@nova/app';
import { type CorteCambios, type CorteZona, MODO_CORTE, MODOS_CORTE, type ModoCorte } from '../data-access/zonas.models';

export interface CorteValue {
  modo: ModoCorte;
  facturasVencidas: number | null;
  diasGracia: number | null;
  maxReintentos: number | null;
}

export function corteValue(corte: CorteZona | null): CorteValue {
  return {
    modo: corte?.modo ?? 'DESACTIVADO',
    facturasVencidas: corte?.facturasVencidas ?? null,
    diasGracia: corte?.diasGracia ?? null,
    maxReintentos: corte?.maxReintentos ?? 3,
  };
}

export function corteCambios(original: CorteZona, value: CorteValue): CorteCambios {
  const cambios: CorteCambios = {};
  if (value.modo !== original.modo) cambios.modo = value.modo;
  if (value.facturasVencidas !== original.facturasVencidas) cambios.facturasVencidas = value.facturasVencidas;
  if (value.diasGracia !== original.diasGracia) cambios.diasGracia = value.diasGracia;
  if (value.maxReintentos !== null && value.maxReintentos !== original.maxReintentos) {
    cambios.maxReintentos = value.maxReintentos;
  }
  return cambios;
}

/** Por qué no se puede pasar a ese modo, o null si se puede. */
function impedimento(corte: CorteZona, destino: ModoCorte): string | null {
  const actual = MODOS_CORTE.indexOf(corte.modo);
  const nuevo = MODOS_CORTE.indexOf(destino);
  if (nuevo <= actual + 1) return null;
  return `Se sube un modo a la vez: antes, ${MODO_CORTE[MODOS_CORTE[actual + 1]].label.toLowerCase()}.`;
}

/** Los cuatro modos; el que no se puede elegir dice por qué. */
export function opcionesModo(corte: CorteZona): AppOption<ModoCorte>[] {
  return MODOS_CORTE.map((modo) => {
    const motivo = impedimento(corte, modo);
    return {
      value: modo,
      label: MODO_CORTE[modo].label,
      description: motivo ? `${MODO_CORTE[modo].descripcion} ${motivo}` : MODO_CORTE[modo].descripcion,
      disabled: motivo !== null,
    };
  });
}

/** Lo que se confirma con la contraseña. */
export function resumenCorte(zona: string, original: CorteZona, value: CorteValue): string {
  if (value.modo === original.modo) return `Se actualizan los datos del corte de ${zona}.`;
  const de = MODO_CORTE[original.modo].label.toLowerCase();
  const a = MODO_CORTE[value.modo].label.toLowerCase();
  return `La zona ${zona} pasará de ${de} a ${a}. ${MODO_CORTE[value.modo].descripcion}`;
}

/** Pasa a un modo que avisa o corta de verdad. */
export function modoConEfectos(original: ModoCorte, nuevo: ModoCorte): boolean {
  return nuevo !== original && (nuevo === 'CON_APROBACION' || nuevo === 'AUTOMATICO');
}
