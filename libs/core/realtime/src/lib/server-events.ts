/**
 * Eventos de SERVER_CRM_NOVA (`docs/eventos-tiempo-real.md`). Se declaran los
 * que la UI ya escucha; cada módulo agrega los suyos con los mismos nombres.
 */
export interface ServerEvents {
  /** Solo super admin, admin y coordinador. */
  'cobranza:caso-cambiado': { casoId: number; clienteId: number };
  /** Solo super admin, admin y coordinador. */
  'cobranza:lote-cambiado': { loteId: number };
  /** Para oficina. */
  'facturacion:cambiada': Record<string, never>;
  /** Para oficina. */
  'ruta-cobro:cambiada': { rutaId: number };
  /** Para todos menos el técnico. `estado` es el valor guardado (puede ser uno antiguo). */
  'ticket-soporte:estado-cambiado': {
    ticketId: number;
    estado: string;
    titulo: string | null;
    tecnico: string | null;
  };
  /** Solo para quien entra o sale del ticket. */
  'ticket-soporte:asignacion-cambiada': {
    ticketId: number;
    cambio: 'ASIGNADO' | 'RETIRADO';
    motivo: 'CREACION' | 'REASIGNACION';
    titulo: string | null;
    estado: string;
    prioridad: string;
    ocurridoEn: string;
  };
}

export type ServerEventName = keyof ServerEvents;
