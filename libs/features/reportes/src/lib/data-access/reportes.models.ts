/** Cada reporte descarga un Excel. Los vacíos no se envían: el servidor rechaza lo que no declara. */
export interface ReporteClientesQuery {
  search?: string;
  estado?: string;
  estadoCobranza?: string;
  servicioInternetId?: number;
  departamentoId?: number;
  municipioId?: number;
  sectorId?: number;
  /** `YYYY-MM-DD`. */
  fechaCreadoDesde?: string;
  fechaCreadoHasta?: string;
  incluirEliminados?: boolean;
}

export interface ReporteFacturacionQuery {
  /** Periodos `YYYYMM`. */
  periodoDesde?: string;
  periodoHasta?: string;
  mesesProyeccion?: number;
  estadosFactura?: string[];
  zonaIds?: number[];
  metodosPago?: string[];
  origenesPago?: string[];
  cobradorIds?: number[];
}

export interface ReporteTicketsQuery {
  fechaDesde?: string;
  fechaHasta?: string;
  agrupacion?: string;
  estados?: string[];
  prioridades?: string[];
  etiquetaIds?: number[];
  tecnicoIds?: number[];
}

/** Este cuerpo lleva fechas como instante, no como día: así lo valida el servidor. */
export interface ReporteCobranzaBody {
  startDate?: string;
  endDate?: string;
  startDateG?: string;
  endDateG?: string;
  userId?: number;
  estados?: string[];
}

export interface ReporteTicketsDiarioBody {
  fechaInicio?: string;
  fechaFin?: string;
  tecnicoId?: number;
  estados?: string[];
  prioridades?: string[];
  modoFecha?: string;
}
