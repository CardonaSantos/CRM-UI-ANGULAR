# usuario-historial

## `UsuarioHistorialController`

Código: `src/modules/usuario-historial/presentation/http/usuario-historial.controller.ts`

### GET /usuarios/yo/historial/tickets

- Acceso: cualquier sesión
- Query `ListarHistorialQueryDto`:
    - `participacion?`: `'TECNICO' | 'APOYO' | 'CREADOR' | 'ASESOR' | 'COMPLETADOR' | 'SOLICITANTE' | 'EJECUTOR'` — IsEnum(Participacion)
    - `resueltos?`: `boolean` — ComoBooleano, IsBoolean
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
- Responde: `{ data: ({ id: number; destinoId: number; fecha: string; fechaFin: null | string; referencia: string; detalle: null | string; cliente: null | { id: number; nombre: string }; estado: null | string; monto: null | number; participacion: ('TECNICO' | 'APOYO' | 'CREADOR' | 'ASESOR' | 'COMPLETADOR' | 'SOLICITANTE' | 'EJECUTOR')[] })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /usuarios/:usuarioId/historial/resumen

- Acceso: Roles: ROLES_SUPERVISION
- Ruta `usuarioId`: `number`
- Query `PeriodoHistorialQueryDto`:
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
- Responde: `{ ticketsResueltos: number; ticketsPendientes: number; ticketsCreados: number; pagos: { cantidad: number; monto: number }; facturasCreadas: number; instalaciones: number; desinstalaciones: number; rutas: number }`

### GET /usuarios/:usuarioId/historial/:tipo

- Acceso: Roles: ROLES_SUPERVISION
- Ruta `usuarioId`: `number`
- Ruta `tipo`: `'tickets' | 'pagos' | 'facturas' | 'rutas' | 'instalaciones' | 'desinstalaciones'`
- Query `ListarHistorialQueryDto`:
    - `participacion?`: `'TECNICO' | 'APOYO' | 'CREADOR' | 'ASESOR' | 'COMPLETADOR' | 'SOLICITANTE' | 'EJECUTOR'` — IsEnum(Participacion)
    - `resueltos?`: `boolean` — ComoBooleano, IsBoolean
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
- Responde: `{ data: ({ id: number; destinoId: number; fecha: string; fechaFin: null | string; referencia: string; detalle: null | string; cliente: null | { id: number; nombre: string }; estado: null | string; monto: null | number; participacion: ('TECNICO' | 'APOYO' | 'CREADOR' | 'ASESOR' | 'COMPLETADOR' | 'SOLICITANTE' | 'EJECUTOR')[] })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /usuarios/:usuarioId/historial/:tipo/excel

- Acceso: Roles: ROLES_SUPERVISION
- Ruta `usuarioId`: `number`
- Ruta `tipo`: `'tickets' | 'pagos' | 'facturas' | 'rutas' | 'instalaciones' | 'desinstalaciones'`
- Query `FiltrosHistorialQueryDto`:
    - `participacion?`: `'TECNICO' | 'APOYO' | 'CREADOR' | 'ASESOR' | 'COMPLETADOR' | 'SOLICITANTE' | 'EJECUTOR'` — IsEnum(Participacion)
    - `resueltos?`: `boolean` — ComoBooleano, IsBoolean
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `StreamableFile`
