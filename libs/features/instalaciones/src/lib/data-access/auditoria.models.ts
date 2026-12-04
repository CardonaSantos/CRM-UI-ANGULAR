import type { AppStatusStyle } from '@nova/app';
import type { Paginated } from '@nova/shared/models';

export type TipoOperacion = 'CREAR_SECRET' | 'ACTIVAR_SECRET' | 'SUSPENDER_SERVICIO' | 'ELIMINAR_SECRET';

export const TIPO_OPERACION: Record<TipoOperacion, string> = {
  CREAR_SECRET: 'Creación del usuario en el router',
  ACTIVAR_SECRET: 'Activación del servicio',
  SUSPENDER_SERVICIO: 'Suspensión del servicio',
  ELIMINAR_SECRET: 'Eliminación del usuario en el router',
};

export type EstadoOperacion = 'PENDIENTE' | 'AUTORIZADA' | 'EJECUTANDO' | 'EXITOSA' | 'PARCIAL' | 'FALLIDA' | 'CANCELADA';

export const ESTADO_OPERACION: Record<EstadoOperacion, AppStatusStyle> = {
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  AUTORIZADA: { label: 'Autorizada', tone: 'info' },
  EJECUTANDO: { label: 'En curso', tone: 'info' },
  EXITOSA: { label: 'Correcta', tone: 'success' },
  PARCIAL: { label: 'Incompleta', tone: 'warning' },
  FALLIDA: { label: 'Falló', tone: 'danger' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
};

interface Persona {
  nombre: string;
}

/** Una operación contra el router, o un hecho suelto de la cuenta. */
export type RegistroPppoe =
  | {
      tipoRegistro: 'OPERACION';
      fecha: string;
      operacion: { id: number; tipo: TipoOperacion; estado: EstadoOperacion; numeroIntento: number; errorMensaje: string | null };
      actores: { iniciadoPor: Persona | null };
    }
  | {
      tipoRegistro: 'AUDITORIA';
      fecha: string;
      auditoria: { id: number; descripcion: string; operadorNombreSnapshot: string | null; operador: Persona | null };
    };

export type HistorialPppoe = Paginated<RegistroPppoe>;
