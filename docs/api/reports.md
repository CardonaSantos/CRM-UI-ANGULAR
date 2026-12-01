# reports

## `ReportsController`

Código: `src/modules/reports/interfaces/rest/constrollers/reports.controller.ts`

### GET /reports/clientes-internet.xlsx

- Acceso: cualquier sesión
- Query `ClientesInternetReportRequest`:
    - `desde?`: `string` — IsISO8601
    - `hasta?`: `string` — IsISO8601
    - `sectorId?`: `number` — IsString
    - `planId?`: `number` — IsString
    - `activos?`: `string` — IsBooleanString
- Responde: `void`
