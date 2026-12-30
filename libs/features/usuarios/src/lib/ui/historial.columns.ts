import { appColumns, dateColumn, moneyColumn, statusColumn, type AppColumnDef, type AppStatusStyle } from '@nova/app';
import { ESTADO_FACTURA, ESTADO_RUTA, METODO_PAGO } from '@nova/core/facturacion';
import { ESTADO_DESINSTALACION, ESTADO_INSTALACION } from '@nova/core/operaciones';
import { ESTADO_TICKET } from '@nova/core/tickets';
import { PARTICIPACION, type RegistroHistorial, type TipoHistorial } from '../data-access/historial.models';

const METODO: Record<string, AppStatusStyle> = Object.fromEntries(
  Object.entries(METODO_PAGO).map(([valor, label]) => [valor, { label, tone: 'neutral' }]),
);

/** Qué muestra cada tipo además de fecha y registro. */
const FORMA: Record<
  TipoHistorial,
  {
    registro: string;
    fin?: string;
    detalle?: string;
    cliente?: boolean;
    estado: { titulo: string; estilos: Record<string, AppStatusStyle> };
    monto?: string;
    participacion?: boolean;
  }
> = {
  tickets: { registro: 'Ticket', fin: 'Cerrado', cliente: true, estado: { titulo: 'Estado', estilos: ESTADO_TICKET }, participacion: true },
  pagos: { registro: 'Factura', detalle: 'Boleta', cliente: true, estado: { titulo: 'Método', estilos: METODO }, monto: 'Cobrado' },
  facturas: { registro: 'Factura', detalle: 'Detalle', cliente: true, estado: { titulo: 'Estado', estilos: ESTADO_FACTURA }, monto: 'Monto' },
  rutas: { registro: 'Ruta', detalle: 'Clientes', estado: { titulo: 'Estado', estilos: ESTADO_RUTA }, monto: 'Cobrado en ella' },
  instalaciones: { registro: 'Instalación', fin: 'Finalizada', cliente: true, estado: { titulo: 'Estado', estilos: ESTADO_INSTALACION }, participacion: true },
  desinstalaciones: { registro: 'Desinstalación', fin: 'Finalizada', cliente: true, estado: { titulo: 'Estado', estilos: ESTADO_DESINSTALACION }, participacion: true },
};

/** El servidor solo ordena por fecha. */
export function historialColumns(tipo: TipoHistorial): AppColumnDef<RegistroHistorial>[] {
  const forma = FORMA[tipo];
  const col = appColumns<RegistroHistorial>();
  const sin = { sortable: false };
  return [
    dateColumn<RegistroHistorial>('fecha', 'Fecha', (r) => r.fecha, { priority: 2 }),
    col.accessor((r) => r.referencia, { id: 'registro', header: forma.registro, enableSorting: false, meta: { priority: 1 } }),
    ...(forma.cliente
      ? [col.accessor((r) => r.cliente?.nombre ?? null, { id: 'cliente', header: 'Cliente', enableSorting: false, meta: { priority: 1 } })]
      : []),
    statusColumn<RegistroHistorial>('estado', forma.estado.titulo, (r) => r.estado, forma.estado.estilos, { ...sin, priority: 2 }),
    ...(forma.monto ? [moneyColumn<RegistroHistorial>('monto', forma.monto, (r) => r.monto, { ...sin, priority: 1 })] : []),
    ...(forma.participacion
      ? [
          col.accessor((r) => r.participacion.map((p) => PARTICIPACION[p]).join(', ') || null, {
            id: 'participacion',
            header: 'Participación',
            enableSorting: false,
            meta: { priority: 2 },
          }),
        ]
      : []),
    ...(forma.fin ? [dateColumn<RegistroHistorial>('fechaFin', forma.fin, (r) => r.fechaFin, { ...sin, priority: 3 })] : []),
    ...(forma.detalle
      ? [col.accessor((r) => r.detalle, { id: 'detalle', header: forma.detalle, enableSorting: false, meta: { priority: 3 } })]
      : []),
  ] as AppColumnDef<RegistroHistorial>[];
}

/** A dónde lleva cada fila. */
export const DESTINO: Record<TipoHistorial, string> = {
  tickets: '/tickets',
  pagos: '/facturas',
  facturas: '/facturas',
  rutas: '/rutas-cobro',
  instalaciones: '/instalaciones',
  desinstalaciones: '/desinstalaciones',
};
