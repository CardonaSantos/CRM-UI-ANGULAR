import type { ClienteFormValue } from './cliente-form';

export interface PasoAlta {
  titulo: string;
  encabezado: string;
  descripcion: string;
  /** Qué campos del formulario se revisan antes de dejar el paso. */
  campos: readonly (keyof ClienteFormValue)[];
}

/** El alta del cliente en orden. Nada se guarda hasta el último paso. */
export const PASOS_ALTA: readonly PasoAlta[] = [
  {
    titulo: 'Datos',
    encabezado: 'Datos del cliente',
    descripcion: 'Quién es.',
    campos: ['nombre', 'apellidos', 'dpi', 'observaciones'],
  },
  {
    titulo: 'Teléfonos',
    encabezado: 'Teléfonos y contactos',
    descripcion: 'El principal sale en facturas y listados. Solo reciben mensajes los que estén encendidos.',
    campos: [],
  },
  {
    titulo: 'Ubicación',
    encabezado: 'Ubicación',
    descripcion: 'Dónde se instala el servicio.',
    campos: ['departamentoId', 'municipioId', 'sectorId', 'direccion', 'coordenadas'],
  },
  {
    titulo: 'Servicio',
    encabezado: 'Servicio y facturación',
    descripcion: 'Qué contrata y cómo se le factura.',
    campos: ['servicioWifiId', 'zonaFacturacionId', 'servicesIds', 'estado', 'fechaInstalacion', 'ip', 'asesorId', 'ssidRouter', 'contrasenaWifi'],
  },
  {
    titulo: 'Archivos',
    encabezado: 'Fotos y documentos',
    descripcion: 'Opcional. Se suben al crear el cliente; también se pueden agregar después desde su ficha.',
    campos: [],
  },
  {
    titulo: 'Revisar',
    encabezado: 'Revisar y crear',
    descripcion: 'Comprueba los datos antes de crear el cliente.',
    campos: [],
  },
];

export const TITULOS_ALTA = PASOS_ALTA.map((p) => p.titulo);
export const PASO_REVISAR = PASOS_ALTA.length - 1;
