# generate-reports

## `GenerateReportsController`

Código: `src/generate-reports/presentation/generate-reports.controller.ts`

### POST /generate-reports/historial-pagos

- Acceso: cualquier sesión
- Body `GenerateHistorialPagosDto`:
    - `ids`: `number[]` — IsArray, IsNotEmpty, IsNumber
- Responde: `void`

### POST /generate-reports/exportar-info

- Acceso: cualquier sesión
- Body `ExportInfoDto`:
    - `ids`: `number[]` — IsArray, IsNotEmpty, IsNumber
- Responde: `void`

### POST /generate-reports/cobranza

- Acceso: cualquier sesión
- Body `QueryCobranzaReport`:
    - `startDate?`: `ISO` — IsDate
    - `endDate?`: `ISO` — IsDate
    - `startDateG?`: `ISO` — IsDate
    - `endDateG?`: `ISO` — IsDate
    - `userId?`: `number` — IsNumber
    - `estados?`: `('PAGADA' | 'PENDIENTE' | 'VENCIDA' | 'ANULADA' | 'PARCIAL')[]`
- Responde: `void`

### POST /generate-reports/tickets/diario

- Acceso: cualquier sesión
- Body `QueryTicketsDailyReportDto`:
    - `fecha?`: `string` — IsString
    - `fechaInicio?`: `string` — IsString
    - `fechaFin?`: `string` — IsString
    - `empresaId?`: `number` — IsInt
    - `tecnicoId?`: `number` — IsInt
    - `estados?`: `('PENDIENTE' | 'NUEVO' | 'ABIERTA' | 'EN_PROCESO' | 'PENDIENTE_CLIENTE' | 'PENDIENTE_TECNICO' | 'RESUELTA' | 'CANCELADA' | 'ARCHIVADA' | 'CERRADO' | 'PENDIENTE_REVISION')[]` — IsArray, IsEnum(EstadoTicketSoporte)
    - `prioridades?`: `('BAJA' | 'MEDIA' | 'ALTA' | 'URGENTE')[]` — IsArray, IsEnum(PrioridadTicketSoporte)
    - `modoFecha?`: `'ACTIVIDAD' | 'APERTURA' | 'CIERRE' | 'ACTUALIZACION'` — IsIn(['ACTIVIDAD', 'APERTURA', 'CIERRE', 'ACTUALIZACION'])
- Responde: `void`
