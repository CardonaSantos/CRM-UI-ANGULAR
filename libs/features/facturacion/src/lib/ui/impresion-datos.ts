import { METODO_PAGO } from '@nova/core/facturacion';
import type { FacturaImpresion } from '../data-access/facturacion.models';

export const metodoTexto = (metodo: string): string => METODO_PAGO[metodo] ?? metodo;

export const totalPagado = (f: FacturaImpresion): number => Math.round(f.pagos.reduce((suma, p) => suma + p.montoPagado, 0) * 100) / 100;

/** Datos de contacto de la empresa, solo los que existan. */
export function contactoEmpresa({ empresa: e }: FacturaImpresion): string[] {
  return [e.direccion, e.telefono && `Tel. ${e.telefono}`, e.pbx && `PBX ${e.pbx}`, e.correo, e.sitioWeb, e.nit && `NIT ${e.nit}`].filter(
    (linea): linea is string => !!linea,
  );
}
