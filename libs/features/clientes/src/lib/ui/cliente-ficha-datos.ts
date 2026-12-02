import type { AppKeyValueItem } from '@nova/app';
import { type ClienteFicha, MODO_CORTE } from '../data-access/clientes.models';

/** Nombre completo del cliente. */
export const nombreFicha = (c: Pick<ClienteFicha, 'nombre' | 'apellidos'>): string => `${c.nombre} ${c.apellidos}`.trim();

/** «14.6, -90.5», o nada si no hay ubicación. */
export function ubicacionTexto(c: ClienteFicha): string | null {
  const u = c.ubicacion;
  return u && u.latitud !== null && u.longitud !== null ? `${u.latitud}, ${u.longitud}` : null;
}

export function datosPersonales(c: ClienteFicha): AppKeyValueItem[] {
  return [
    { label: 'Nombre', value: c.nombre },
    { label: 'Apellidos', value: c.apellidos },
    { label: 'Teléfono', value: c.telefono },
    { label: 'DPI', value: c.dpi },
    { label: 'Referencia', value: c.contactoReferenciaNombre },
    { label: 'Teléfono de referencia', value: c.contactoReferenciaTelefono },
    { label: 'Observaciones', value: c.observaciones, wide: true },
  ];
}

export function datosUbicacion(c: ClienteFicha): AppKeyValueItem[] {
  return [
    { label: 'Departamento', value: c.departamento?.nombre },
    { label: 'Municipio', value: c.municipio?.nombre },
    { label: 'Sector', value: c.sector?.nombre },
    { label: 'Coordenadas', value: ubicacionTexto(c) },
    { label: 'Dirección', value: c.direccion, wide: true },
  ];
}

export function datosServicio(c: ClienteFicha): AppKeyValueItem[] {
  const plan = c.servicio;
  return [
    { label: 'Plan', value: plan ? `${plan.nombre}${plan.velocidad ? ` · ${plan.velocidad} Mbps` : ''}` : null },
    { label: 'Precio', value: plan?.precio, kind: 'money' },
    { label: 'Instalado el', value: c.fechaInstalacion, kind: 'date' },
    { label: 'Asesor', value: c.asesor?.nombre },
    { label: 'Recordatorios', value: c.facturacionZona ? (c.facturacionZona.enviarRecordatorio ? 'Sí' : 'No') : null },
  ];
}

/** Días de la zona: pago, generación de la factura y la regla de corte. */
export function datosZona(c: ClienteFicha): AppKeyValueItem[] {
  const z = c.facturacionZona;
  if (!z) return [{ label: 'Zona de facturación', value: null }];
  const { modo, facturasVencidas, diasGracia } = z.corte;
  const regla = [facturasVencidas ? `${facturasVencidas} facturas vencidas` : null, diasGracia ? `${diasGracia} días de gracia` : null]
    .filter(Boolean)
    .join(' · ');
  return [
    { label: 'Zona de facturación', value: z.nombre },
    { label: 'Día de pago', value: z.diaPago },
    { label: 'Se factura el día', value: z.diaGeneracionFactura },
    { label: 'Corte', value: `${MODO_CORTE[modo].label}${regla ? ` (${regla})` : ''}` },
  ];
}


/** «2 h 15 min», «45 min»; sin dato, nada. */
export function duracionTexto(minutos: number | null | undefined): string | null {
  if (minutos === null || minutos === undefined) return null;
  const total = Math.max(0, Math.round(minutos));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** `202611` → fecha del 1.º de ese mes, para darle formato; si no se entiende, nada. */
export function periodoFecha(periodo: string | null | undefined): Date | null {
  const m = /^(\d{4})(\d{2})$/.exec(periodo ?? '');
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, 1) : null;
}
