# credito

## `VerifyCustomerController`

Código: `src/credito/verify-customer/presentation/verify-customer.controller.ts`

### GET /verify-customer/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `unknown`

## `CreditoController`

Código: `src/credito/presentation/credito.controller.ts`

### POST /credito

- Acceso: cualquier sesión
- Body `CrearCreditoDto`:
    - `clienteId`: `number` — IsInt, IsPositive
    - `montoCapital`: `string` — IsString
    - `interesPorcentaje`: `string` — IsString
    - `interesMoraPorcentaje`: `string` — IsString
    - `interesTipo`: `'FIJO' | 'VARIABLE'` — IsEnum(InteresTipo)
    - `plazoCuotas`: `number` — IsInt, Min(1)
    - `frecuencia`: `'MENSUAL' | 'QUINCENAL' | 'SEMANAL' | 'CUSTOM'` — IsEnum(FrecuenciaPago)
    - `intervaloDias`: `number` — IsInt, Min(1)
    - `fechaInicio`: `ISO` — IsDateString
    - `creadoPorId`: `number` — IsInt, IsPositive
    - `tipoGeneracionCuotas`: `'CUSTOM' | 'AUTOMATICA'` — IsString, IsIn(['AUTOMATICA', 'CUSTOM'])
    - `engancheMonto?`: `string` — IsString
    - `engancheFecha?`: `string` — IsDateString
    - `cuotasCustom?`: `{ numeroCuota: number; fechaVencimiento: string; montoCapital: string; montoInteres: string }[]` — IsArray, ValidateNested
    - `origenCredito?`: `'TIENDA' | 'CAMPO' | 'ONLINE' | 'REFERIDO' | 'USUARIO'` — IsEnum(OrigenCredito)
    - `observaciones?`: `string` — IsString
- Responde: `{}`

### GET /credito/find-many

- Acceso: cualquier sesión
- Query `GetCreditosQueryDto`:
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1)
    - `search?`: `string` — IsString
    - `estado?`: `'ACTIVO' | 'EN_MORA' | 'COMPLETADO' | 'CANCELADO'` — IsEnum(EstadoCredito)
- Responde: `{ data: {}[]; meta: { total: number; page: number; lastPage: number } }`

### GET /credito/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `null | {}`

### DELETE /credito/delete-all

- Acceso: RETIRADO (410): no usar
- Responde: `number`

## `CreditoCuotasController`

Código: `src/credito/credito-cuotas/presentation/credito-cuotas.controller.ts`

### POST /credito-cuotas

- Acceso: cualquier sesión
- Body `createCreditoCuotaDto`: `{}`
- Responde: `void`

## `CreditoCronController`

Código: `src/credito/credito-cron/presentation/credito-cron.controller.ts`

## `CuotasPagoController`

Código: `src/credito/cuotas-pago/presentation/cuotas-pago.controller.ts`

### POST /cuotas-pago/create-pago

- Acceso: cualquier sesión
- Body `CreateCuotasPagoDto`:
    - `cuotaId`: `number` — IsInt
    - `userId`: `number` — IsInt
    - `monto`: `number` — IsNumber
    - `creditoId`: `number` — IsInt
    - `fechaPago?`: `string` — IsString
    - `metodoPago`: `string` — IsString
    - `referencia?`: `string` — IsString
    - `observacion?`: `string` — IsString
- Responde: `void`

### POST /cuotas-pago/delete-pago

- Acceso: cualquier sesión
- Body `DeletePagoCuotaDto`:
    - `pagoCuotaId`: `number` — IsInt
    - `userId`: `number` — IsInt
- Responde: `void`

### POST /cuotas-pago/pay-mora-cuota

- Acceso: cualquier sesión
- Body `PayMoraCuotaDto`:
    - `moraId`: `number` — IsInt
    - `userId`: `number` — IsInt
- Responde: `void`

## `CreditoClienteExpedienteController`

Código: `src/credito/credito-cliente-expediente/presentation/credito-cliente-expediente.controller.ts`

### POST /credito-cliente-expediente/:clienteId/archivos

- Acceso: cualquier sesión
- Multipart: `FilesInterceptor('files')`
- Ruta `clienteId`: `number`
- Archivo `files`: `unknown[]`
- Body `UploadArchivosDto`:
    - `fuenteIngresos?`: `string` — IsString
    - `tieneDeudas?`: `boolean` — transforma, IsBoolean
    - `detalleDeudas?`: `string` — IsString
    - `referencias?`: `{ nombre: string; telefono: string; relacion: string }[]` — transforma, ValidateNested
    - `tipos`: `('OTRO' | 'DPI' | 'CASA' | 'NEGOCIO' | 'RECIBO_LUZ')[]` — IsArray, IsEnum(TipoArchivoCliente), transforma
    - `descripciones?`: `string[]` — IsArray, IsString, transforma
- Responde: `{ expediente: {}; mensaje: string }`

### GET /credito-cliente-expediente

- Acceso: cualquier sesión
- Responde: `{}[]`

### GET /credito-cliente-expediente/:creditoId/expediente

- Acceso: cualquier sesión
- Ruta `creditoId`: `number`
- Responde: `({ referencias: { id: number; nombre: string; creadoEn: ISO; telefono: string; actualizadoEn: ISO; expedienteId: number; relacion: string }[]; archivos: ({ id: number; creadoEn: ISO; estado: string; mimeType: string; descripcion: null | string; actualizadoEn: ISO; expedienteId: number; tipo: 'OTRO' | 'DPI' | 'CASA' | 'NEGOCIO' | 'RECIBO_LUZ'; url: string; key: string; bucket: string; size: number; eliminadoAt: null | ISO })[]; id: number; creadoEn: ISO; clienteId: number; fuenteIngresos: null | string; tieneDeudas: null | boolean; detalleDeudas: null | string; actualizadoEn: ISO })[] | { mensaje: string }`

### DELETE /credito-cliente-expediente/delete-all-archivo

- Acceso: RETIRADO (410): no usar
- Responde: `{ count: number }`

### DELETE /credito-cliente-expediente/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `void`

## `ContratoController`

Código: `src/credito/contrato/presentation/contrato.controller.ts`

### POST /contrato

- Acceso: cualquier sesión
- Body `CreateContratoDto`:
    - `creditoId?`: `number`
    - `contenido`: `string` — IsString
    - `version?`: `string` — IsString
    - `firmadoEn?`: `string` — IsString
- Responde: `{ id: number; creditoId: number; contenido: string; version: string; firmadoEn: null | ISO; creadoEn: ISO; actualizadoEn: ISO }`

### POST /contrato/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ id: number; creditoId: number; contenido: string; version: string; firmadoEn: null | ISO; creadoEn: ISO; actualizadoEn: ISO }`

### DELETE /contrato/delete/all

- Acceso: cualquier sesión
- Responde: `number`

### DELETE /contrato/delete/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `void`

### GET /contrato

- Acceso: cualquier sesión
- Responde: `({ id: number; creditoId: number; contenido: string; version: string; firmadoEn: null | ISO; creadoEn: ISO; actualizadoEn: ISO })[]`

## `PlantillaLegalController`

Código: `src/credito/plantilla-legal/presentation/plantilla-legal.controller.ts`

### POST /plantillas-legales

- Acceso: cualquier sesión
- Body `CreatePlantillaLegalDto`:
    - `tipo`: `'CONTRATO' | 'PAGARE'` — IsEnum(TipoPlantillaLegal)
    - `nombre`: `string` — IsString, IsNotEmpty, MaxLength(150)
    - `contenido`: `string` — IsString, IsNotEmpty
    - `version`: `string` — IsString, IsNotEmpty, MaxLength(50)
    - `activa?`: `boolean` — IsBoolean
- Responde: `{ id: number; tipo: 'CONTRATO' | 'PAGARE'; nombre: string; contenido: string; version: string; activa: boolean; creadoEn: ISO; actualizadoEn: ISO }`

### GET /plantillas-legales

- Acceso: cualquier sesión
- Query `tipo`: `'CONTRATO' | 'PAGARE'`
- Query `soloActivas`: `boolean`
- Responde: `({ id: number; tipo: 'CONTRATO' | 'PAGARE'; nombre: string; contenido: string; version: string; activa: boolean; creadoEn: ISO; actualizadoEn: ISO })[]`

### GET /plantillas-legales/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `{ id: number; tipo: 'CONTRATO' | 'PAGARE'; nombre: string; contenido: string; version: string; activa: boolean; creadoEn: ISO; actualizadoEn: ISO }`

### GET /plantillas-legales/:creditoId/:plantillaId

- Acceso: cualquier sesión
- Ruta `creditoId`: `number`
- Ruta `plantillaId`: `number`
- Responde: `{ plantillaId: number; creditoId: number; html: string }`

### PATCH /plantillas-legales/:id

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Body `UpdatePlantillaLegalDto`:
    - `tipo?`: `'CONTRATO' | 'PAGARE'` — IsEnum(TipoPlantillaLegal)
    - `nombre?`: `string` — IsString, IsNotEmpty, MaxLength(150)
    - `contenido?`: `string` — IsString, IsNotEmpty
    - `version?`: `string` — IsString, IsNotEmpty, MaxLength(50)
    - `activa?`: `boolean` — IsBoolean
- Responde: `{ id: number; tipo: 'CONTRATO' | 'PAGARE'; nombre: string; contenido: string; version: string; activa: boolean; creadoEn: ISO; actualizadoEn: ISO }`

### PATCH /plantillas-legales/:id/activar

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `void`

### PATCH /plantillas-legales/:id/desactivar

- Acceso: cualquier sesión
- Ruta `id`: `number`
- Responde: `void`
