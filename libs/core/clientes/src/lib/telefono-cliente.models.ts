export const RELACIONES_CONTACTO = ['TITULAR', 'REFERENCIA', 'FAMILIAR', 'CONYUGE', 'TRABAJO', 'VECINO', 'PAGADOR', 'OTRO'] as const;
export type RelacionContacto = (typeof RELACIONES_CONTACTO)[number];

export const RELACION_CONTACTO: Record<RelacionContacto, string> = {
  TITULAR: 'Titular',
  REFERENCIA: 'Referencia',
  FAMILIAR: 'Familiar',
  CONYUGE: 'Cónyuge',
  TRABAJO: 'Trabajo',
  VECINO: 'Vecino',
  PAGADOR: 'Quien paga',
  OTRO: 'Otro',
};

/** Un número del cliente, como lo manda el servidor en `telefonos`: el principal va primero. */
export interface TelefonoCliente {
  nombre: string;
  telefono: string;
  relacion: RelacionContacto;
  esPrincipal: boolean;
  /** Recibe mensajes. */
  whatsapp: boolean;
  nota?: string | null;
}
