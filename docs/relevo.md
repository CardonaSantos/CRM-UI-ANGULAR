# CRM NOVA UI — Relevo entre chats

> Dónde va el trabajo y cómo se trabaja. **Léelo al empezar un chat y actualízalo al cerrar cada módulo o antes de cambiar de chat.**
> Última actualización: 1-dic-2026.

## Mensaje para abrir el siguiente chat

```
Lee docs/relevo.md y las guías que indica. Vamos con el módulo 7 (Empresa) de
docs/checklist-modulos.md, trabajando igual que en el chat anterior: primero haz git fetch y
revisa el módulo en el código más reciente de ../SERVER_CRM_NOVA (solo lectura), dime rutas, pantallas, piezas del kit que
faltan y decisiones, y espera mi visto bueno antes de escribir código.
```

## 1. Qué leer, en orden

| # | Archivo | Para qué |
|---|---|---|
| 1 | `CLAUDE.md` | límites, carpetas, nomenclatura, Angular, datos y errores (se carga solo) |
| 2 | este | estado y forma de trabajo |
| 3 | `docs/checklist-modulos.md` | módulo, rutas del servidor y pasos |
| 4 | `docs/guia-patrones-ui.md` | página, drawer, diálogo, botones, carga, vacío, navegación |
| 5 | `docs/guia-desarrollo-ui.md` | contrato, sesión, errores y detalle por módulo (§6) |
| 6 | `docs/api/<modulo>.md` | forma de cada ruta |
| 7 | `docs/guia-dashboards.md` | solo para indicadores, gráficas o tiempo real |

## 2. Estado

| Qué | Estado |
|---|---|
| Fase 0 y Fase 1 (shell y kit con catálogo `/_design`) | ✅ |
| Fase K (K1–K9: sesión, errores, URL, cambios sin guardar…) | ✅ 30-nov |
| **Módulo 1, dashboard e inicio del técnico** | ✅ 1-dic, aprobado por el dueño. Falta probarlo contra el servidor real |
| **Módulo 2, Sectores** (con K25) | ✅ 1-dic, revisado por el dueño (con la barra en las listas desplegables). Falta probarlo contra el servidor real |
| **Módulo 3, Categorías de soporte** | ✅ 1-dic, revisado por el dueño. Falta probarlo contra el servidor real |
| **Módulo 4, Servicios** | ✅ 1-dic, revisado por el dueño. Falta probarlo contra el servidor real |
| **Módulo 5, Zonas de facturación** | ✅ 1-dic, revisado por el dueño. Falta probarlo contra el servidor real |
| **Módulo 6, Usuarios y perfil** | ✅ 1-dic, revisado por el dueño (con `app-image-crop-dialog`: toda imagen se encuadra antes de subir). Falta probarlo contra el servidor real |
| **Módulo 7, Empresa** | ✅ 1-dic, revisado por el dueño (commit `e91a0ec`). Falta probarlo contra el servidor real |
| **Módulo 8, Clientes** | ⏳ 8a (lista) ✅ revisada y commiteada; **8b (alta y edición con contactos adicionales) ✅ 1-dic, pendiente de revisión del dueño**; **8c-1 (ficha: resumen, servicio y red, acciones) ✅ 1-dic, pendiente de revisión**; **8c-2 (facturas, tickets, archivos, historial, comunicaciones) ✅ 1-dic, pendiente de revisión**; 8c-1 commiteada (`4b474b4`). Sin commit de 8c-2 |
| **Confirmar antes de guardar** | ✔ 1-dic: todo alta y edición pide un diálogo (`confirmCreate` / `confirmSave` del kit) después de validar y antes de enviar; sin cambios no se pregunta. Aplicado a clientes, planes, servicios, usuarios, empresa, zonas y perfil. Los diálogos de catálogo simple (sectores, etiquetas, soluciones, tipos) usan su botón «Guardar» como confirmación |

Git: `main` es la rama de trabajo; `checkpoints` guarda puntos de control. UI subido a `origin/main` y `origin/checkpoints` hasta `e91a0ec` (1-dic).
Servidor revisado: `refactorizaciones-hexagonales` en `7ea8e04` (1-dic; `cliente #1` amplía `customer-to-table`, `#2` busca por DPI e id y `#3` agrega los contactos adicionales con migración; los tres autorizados por el dueño y subidos a esa rama y a `checkpoints-refactorizaciones`. La migración de `#3` la aplica el dueño con `prisma migrate deploy`). `a772a66` (`zona-facturacion #6`) y los dos commits de contraseñas (`#7` y `cobranza #4`, `f8d9840`) están subidos a esa rama y a `checkpoints-refactorizaciones`. `main` no se toca.
La rama `checkpoints-refactorizaciones` **local** está atrasada: mirar siempre `origin/`.
El servidor es de solo lectura; si hiciera falta tocarlo, avisar antes qué y por qué, solo en la rama que corresponda y nunca en `main`.

### Lo que quedó construido

- **`libs/features/dashboard`:** `/inicio?tab=resumen|finanzas|clientes|operacion` y `/tecnico/inicio`.
  Filtros `meses`, `agrupar`, `preset`, `desde`, `hasta` en la URL.
- **`libs/core/tickets`:** modelos, api, queries y mapas de etiqueta y tono. **El módulo 9 los reutiliza.**
- **`libs/core/realtime`:** `RealtimeService` e `injectInvalidateOn` (el evento solo invalida).
- **`libs/shared/models`:** `Referencia`, `PrioridadTicket`, `EstadoTicket`, `EstadoCobranzaCliente`, `Paginated`, `ListQuery`.
- **Kit nuevo:** `app-stat-group` (con `[bar]`), `app-item-list`, `[appSpan]`, `app-card [link]`,
  `app-stat-card [link]`, paleta `--app-chart-1…6`, datos anteriores en `app-data-state`,
  `formatStat`, `formatDuration`, `formatPeriodKey`, `formatDateRange`, `formatCompactNumber`.
- Dependencia nueva, aprobada: `socket.io-client`.

## 3. Cómo se trabaja

### Ritmo y pausas

1. **Revisar** el módulo en el servidor: primero `git fetch` y trabajar sobre lo más reciente; leer el código (controlador, DTO, presenter), cambios de contrato y eventos. No fiarse solo de `docs/api`.
2. **Presentar** rutas, pantallas, piezas del kit que faltan, DTOs (qué se reutiliza) y decisiones. **Parar y esperar.**
3. Si hay una duda de diseño sin convención escrita: investigar, proponer en la guía y **esperar aprobación** antes de construir.
4. Construir: piezas del kit (entrada en `/_design` y test) → `data-access` → pantallas → tests.
5. **Verificar:** `npm run check`, `npm run e2e` y **mirar capturas** en escritorio, oscuro y 360 px.
6. Informar y **parar**. El dueño revisa antes de seguir.

- Si el dueño pregunta "¿qué sugieres?": responder con recomendación, boceto y costo, **sin construir** hasta que diga.
- Respuestas en español, cortas y claras, diciendo lo que no se probó o quedó fuera.

### Permisos

- Commits y push: **solo si el dueño lo pide en ese momento.** `checkpoints` se mueve solo cuando lo pide.
- Dependencias: preguntar. Servidor: solo lectura, sin leer su `.env` ni levantarlo contra datos reales.

### Criterios que pidió el dueño

- **DTOs sin duplicar**, con nombres idóneos; si uno es idéntico a otro, se reutiliza. Reutilizar solo si coinciden forma **y** significado.
- **El servidor dice qué se pinta** (formas, gráficas, `acciones`, sockets); la UI decide cómo, idiomáticamente.
- Pantallas legibles, seccionadas, sin desperdiciar espacio y que no se vean planas.
- **Navegación** (1-dic): las pantallas de inicio no llevan retorno ni migas; las demás sí, sin gastar alto. Ver patrones §2.

## 4. Lo que dejó el módulo 2 (patrón de CRUD a copiar)

- `libs/features/sectores`: `data-access` (una fábrica de mutaciones que invalida al terminar, bien o mal),
  `ui/<entidad>.columns.ts`, `<entidad>-form.ts` (alta y "solo lo cambiado"), `<entidad>-dialog.ts` y
  `pages/<entidad>-list.page.ts` sobre `app-crud-page`.
- `libs/core/catalogs`: departamentos y municipios. Zonas, planes, técnicos y opciones de sector van aquí.
- Kit: `app-crud-page` con `backLink`, `appPageFilters`, `clickableRows` y `appEmptyActions`;
  `AppMenuItem.hint`; `numberColumn` con `link`.
- Librería nueva: copiar los archivos de configuración de otra y agregar solo el alias (sin el generador de Nx).
  Un `nx serve` ya abierto no ve el alias nuevo: hay que reiniciarlo.

### Del módulo 3

- Dos listas en una sección: `app-page` + `app-segmented appPageTabs` + un panel por vista (`ui/*-panel.ts`).
  El panel expone `abrir()` para la acción de la cabecera.
- Error del servidor sin `campos` que pertenece a un input: devolverlo desde `submit()` con su `fieldTree`.

### Del módulo 4 (primer alta y edición en página: el patrón para lo grande)

- Rutas `<seccion>`, `<seccion>/nuevo`, `<seccion>/:id/editar` con `unsavedChangesGuard`; la página expone `unsaved`.
- Alta: `markSaved`, toast y `navigateByUrl(lista, { replaceUrl: true })`. Edición: `history.back(lista)`, que conserva filtros.
- Edición: ver la receta en patrones §10 (no pisar lo escrito).
- Formulario primero en el DOM y lo secundario después (`app-grid` + `appSpan`): `app-split` pone el lateral arriba en móvil.
- `whenStable()` no termina en un spec con una petición abierta: ceder el turno con `setTimeout`.

### Del módulo 5

- Corte: página con `askPassword` al guardar; la acción deja el diálogo abierto salvo rechazo de la zona (`pages/zona-corte.page.ts`).
- Permiso que el coordinador no debe heredar: agregarlo solo en la entrada `ADMIN` de `ROLE_PERMISSIONS`.
- Que la contraseña "se pida" no prueba que el servidor la compruebe: buscar en el caso de uso `reautenticacion.confirmar`.

### Del módulo 6

- Una librería con dos rutas del shell (`USUARIOS_ROUTES`, `PERFIL_ROUTES`): el `index.ts` exporta ambas.
- Acciones de una entidad que comparten lista y ficha: `injectUsuarioAcciones()` devuelve el menú ("⋯") y las señales de sus diálogos; `nv-usuario-dialogos` los pinta.
- Formulario de contraseña reutilizable (`ui/contrasena-form.ts`): no sabe de rutas, recibe `guardar`; sirve en diálogo y en página.
- Un `<input type="file">` no va en una feature: se usa el kit (`app-file-upload` para listas, `app-image-upload` para foto o portada, que ya encuadra con `app-image-crop-dialog`; ese diálogo sirve solo para cualquier imagen).
- Dentro de `appDataReady` la variable es `any`: indexar un `Record` con ella no compila; usar un método tipado.
- `AppStatusStyle.label` es opcional: para armar opciones, `label ?? valor`.

## 5. Pendientes conocidos

- Módulo 6: avatar en la barra superior (el token no lo trae; saldría de `/usuarios/yo`).

- Resuelto 1-dic (`zona-facturacion #7`, `cobranza #4`, subidos): el corte de zona y aprobar/reintentar lotes no comprobaban la contraseña. Al migrar cobranza (módulo 12), aprobar y reintentar envían `{ contrasenaActual }` con `passwordConfirmation()`. Probado solo con pruebas del servidor, no por HTTP.

- Probar el dashboard y el tiempo real contra el backend local de pruebas y por rol (solo con datos simulados).
- Campos del servidor que el dashboard no pinta: anotados en el checklist, módulo 1.
- Clientes por ubicación: con decenas de sectores la gráfica crece demasiado; quizá tabla.
- Enlaces del dashboard a módulos sin migrar caen en la página "pendiente".
- Módulo 8: comprobar que `/clientes?estadoCobranza=` excluye desinstalados como el dashboard.
- `app-data-table` todavía reemplaza los datos por el error si falla una actualización; mide más de 250 líneas.
- Bundle inicial ≈930 kB: sobre el aviso de 800 kB (error en 1.2 MB).
- `eventos-tiempo-real.md` del servidor dice que Socket.IO reintenta tras rechazar el handshake; no lo hace (corregir allá).

## 6. Trampas de este equipo

- Comandos Bash largos con heredoc fallan sin aplicar nada: escribir el script con la herramienta de archivos y ejecutarlo. No hay Python: los parches se hacen con scripts `.mjs`.
- El generador de Nx reformatea `eslint.config.mjs` y `tsconfig.base.json`: copiarlos antes, restaurar y agregar solo el alias.
  Además crea un componente de ejemplo y README que se borran; una librería sin specs falla en `test`.
- Detener `nx serve` deja un proceso hijo ocupando el puerto: comprobarlo. Un `npm start` del dueño no se toca; usar otro puerto.
- `e2e` reutiliza lo que haya en el 4200.
- La ruta temporal lleva un apóstrofo y rompe las comillas de Bash: escribir los scripts a archivo y pasar la ruta con `cygpath`.
- Una librería sin specs falla en `test`; una comilla invertida en un comentario de un `template:` rompe el build.
- `npm run check` puede fallar por tiempos con un servidor de desarrollo corriendo: repetir y, si insiste, investigar.
- Capturas sin backend: Playwright con `page.route(/\/api\//)` simulado y sesión falsa en `localStorage['nova:sesion']`.
  Esperar a que recompile antes de capturar.
- ECharts 6: no usar `grid.containLabel`; con leyenda abajo, `grid.bottom: 56`.
