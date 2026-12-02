# CRM NOVA UI — Relevo entre chats

> Dónde va el trabajo y cómo se trabaja. **Léelo al empezar un chat y actualízalo al cerrar cada módulo o antes de cambiar de chat.**
> Última actualización: 2-dic-2026.

## Mensaje para abrir el siguiente chat

```
Lee docs/relevo.md (en especial §2) y las guías que indica. El módulo 8 (Clientes) y la estética
«Relieve» del kit están aprobados y comiteados. Sigue el módulo 9 (Tickets): el plan y las
decisiones abiertas están en docs/checklist-modulos.md §9. Primero git fetch en ../SERVER_CRM_NOVA
(solo lectura), confirma que el plan sigue vigente y espera mi visto bueno antes de escribir código.
Commits y push solo cuando yo lo pida; en el servidor nada a main y solo con mi autorización por
cada cambio, mostrando el diff antes.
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
| **Módulo 8, Clientes** | ✅ 2-dic construido (8a lista, 8b alta/edición, 8c ficha), subido a las ramas y **aprobado por el dueño** (2-dic). Detalle en §2.1 |
| **Estética «Relieve» del kit** | ✅ 2-dic, aprobada por el dueño en las páginas y comiteada (patrones §7). Detalle en §2.0 |
| **Confirmar antes de guardar** | ✔ 1-dic: todo alta y edición pide un diálogo (`confirmCreate` / `confirmSave` del kit) después de validar y antes de enviar; sin cambios no se pregunta. Aplicado a clientes, planes, servicios, usuarios, empresa, zonas y perfil. Los diálogos de catálogo simple (sectores, etiquetas, soluciones, tipos) usan su botón «Guardar» como confirmación |

Git: `main` es la rama de trabajo; `checkpoints` guarda puntos de control; ambas se mueven juntas y se suben solo cuando el dueño lo pide. UI en `origin/main` y `origin/checkpoints` (2-dic, módulo 8 completo; ver `git log`).
Servidor revisado: `refactorizaciones-hexagonales` y `checkpoints-refactorizaciones` en `52236df` (`cliente #4`: la ficha trae `cuentaPppoe`, sin migración; el dueño debe reiniciar su servidor local). Antes: `cliente #1` amplía `customer-to-table`, `#2` busca por DPI e id, `#3` agrega contactos adicionales (migración `prisma migrate deploy`), `zona-facturacion #6`, contraseñas (`#7`, `cobranza #4`). Todos autorizados uno a uno y subidos solo a esas dos ramas; `main` del servidor (`108c6ef`) no se toca nunca.
La rama `checkpoints-refactorizaciones` **local** está atrasada: mirar siempre `origin/`.
El commit de «Relieve» (2-dic) está en `main` y `checkpoints` locales: comprobar con `git status -sb` si ya se subió. El servidor no cambió.
El servidor es de solo lectura; si hiciera falta tocarlo, avisar antes qué y por qué, solo en la rama que corresponda y nunca en `main`.

### 2.0 Estética «Relieve» (2-dic)

**Dónde está:** `libs/app/src/theme/app-relieve{,-controls,-data,-ambiente}.css` (importados en `apps/crm/src/styles.css`), avisos emergentes en `app-theme.css`, tema de gráficas en `app-chart.ts`. Reglas en patrones §7.
**Pendiente:** (1) fuente: se recomendó **Inter** en lugar de IBM Plex Sans Condensed (dejando Plex Mono), ofreciendo antes un comparador en `/_design`; el dueño no ha decidido; (2) la prueba `ux.spec.ts` «el menú ilumina…» no simula la API: con el servidor del dueño encendido la sesión falsa recibe 401 y falla a ratos; (3) «IP» en la lista de clientes y «Tipo de pago» en la ficha salen en blanco en vez de «—»; (4) sin probar en un equipo modesto (el vidrio es lo que más puede costar); (5) ECharts no tiene activado el gráfico de pastel.

### 2.1 Módulo 8, Clientes: qué hay y qué falta

**Hecho (2-dic):** lista con KPIs y filtros en la URL; alta y edición por secciones con contactos adicionales y confirmación antes de guardar; ficha `/clientes/:id?tab=` con tarjeta de resumen, avisos (eliminado, excluido del corte) y pestañas Resumen (ubicación con mapa satélite y atajos a Google Maps), Facturas (tabla con saldo), Tickets (tabla + panel lateral ancho con toda la actividad: cambios y comentarios con imágenes en miniatura, desde `GET /ticket-soporte/:id/actividad`), Red (IP y cuenta PPPoE, solo lectura; Wi-Fi oculto con ojo), Archivos (galería con carrusel y pantalla completa), Historial y Comunicaciones (ocultos al técnico). Acciones de la ficha: Editar, Generar factura (año en selector, un mes o rango), Excluir/Incluir en el corte. **Eliminar vive solo en la pantalla de editar** (y en el menú «⋯» de la lista).
**Falta:** (1) comprobar lo de «Sin verificar» (mis pruebas usaron respuestas simuladas); (2) crear contrato y documento: depende de instalaciones y plantillas; (3) subir y quitar archivos del cliente; (4) registrar pago: es del módulo Facturas; (5) servidor, con autorización por cambio: el texto de actividad del ticket trae ids de técnico en vez de nombres, y `ActualizarClienteDto` hereda `contactos` y lo ignora (`cliente #5`); (6) mapa interactivo o rutas dentro de la app: `@angular/google-maps` + llave (K16).
**Sin verificar:** el mapa dibujando (el entorno de pruebas no llega a Google), pantalla completa de la galería, imágenes reales del CDN, la consulta de PPPoE y la actividad del ticket contra datos reales.

### 2.2 Convenciones decididas (resumen; el detalle está en las guías)

- **Migas sin «Inicio»** (2-dic): empiezan en la sección; «Inicio» llevaba al dashboard y no a «volver». Una sola barra con «←» y migas.
- **Confirmar antes de guardar:** todo POST/PATCH/DELETE pide diálogo tras validar; sin cambios no se pregunta ni se envía.
- **Mostrar solo lo que existe:** un dato sin valor no se pinta (nada de filas con «—» en secciones de solo lectura); secciones compactas; cifras de apoyo en una franja de una línea (`nv-cifras-strip`).
- **Detalle de un registro dentro de otro:** panel lateral (`app-drawer`, `size="form"` o `"wide"`), no página. Comentarios con imágenes: miniatura chica y visor con carrusel (`app-gallery [compact]`).
- **Datos sensibles:** nunca credenciales PPPoE en la ficha; Wi-Fi con `app-secret-value`. El técnico no ve Historial ni Comunicaciones.
- **Sin textos técnicos de servidor** en la interfaz (nada de «el servidor lo avisa»). Mensajes para el usuario común.
- **Selectores, no números escritos,** cuando las opciones son pocas (año de factura).
- **Eliminar** va dentro de la edición, no en la ficha.
- **Kit:** lo visual y las animaciones se afinan después; pieza nueva = entrada en `/_design` + test.
- **Formato:** no correr `prettier --write` sobre carpetas enteras (el repo no sigue el ancho por defecto y reescribe cientos de líneas); editar a mano.
- **Servidor:** solo lectura salvo autorización explícita por cada cambio con el diff mostrado; solo a `refactorizaciones-hexagonales` y `checkpoints-refactorizaciones`, avance rápido, sin `--force`, sin merges, nunca `main`. Nunca leer su `.env` ni correrlo contra datos reales (URL falsa para prisma/jest).
- **Trampas conocidas:** en Bash los heredocs con comillas fallan (usar Write); errores de plantilla solo salen en el dev-server o `ng build`, no en `tsc`; peticiones sin responder bloquean `whenStable` en pruebas; el puerto 4200 puede ser del servidor del dueño (comprobar la hora de inicio antes de matar nada); las suites de casos de uso del servidor no cargan por ESM (preexistente) y `tsc` del servidor falla en `test/app.e2e-spec.ts` (preexistente); `app:test` puede fallar una vez por lentitud: repetir.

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
- Relieve: sin probar en un equipo modesto (el vidrio de la barra y los paneles es lo que más puede costar). El kit no activa gráficas de pastel en ECharts.
- Lista de clientes («IP») y ficha («Tipo de pago»): un dato vacío sale en blanco en vez de «—».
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
