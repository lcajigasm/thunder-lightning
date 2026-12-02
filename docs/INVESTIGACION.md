# Thunder Lightning — Investigación y definición

Fecha: 2 de diciembre de 2026 · Thunderbird instalado: **161.0** (release mensual) · ESR vigente: 153.8

## 1. Estado actual de Thunderbird (fin de 2026)

Lo que Thunderbird de escritorio **tiene** o está construyendo según el roadmap oficial
(roadmaps.thunderbird.net, actualizado 22-oct-2026) y la documentación de la API de extensiones (MV3, TB 161):

| Área | Estado |
|---|---|
| Exchange (EWS / Graph) | Disponible desde 145, en expansión (calendario, libreta) |
| Base de datos global "Panorama" | En curso; habilitará la **vista de conversación** (planificada) |
| Rediseño de ajustes, compose y diálogos de calendario | En curso (primera ola a finales de 2026) |
| Notificaciones nativas con acciones rápidas | Disponible (jul-2025) |
| Protección anti-tracking / anti-phishing | "Mejora continua" (bloqueo de contenido remoto por defecto) |
| OAuth2, Account Hub, firmas discretas | Disponible |
| JMAP | Planificado para 2027 |
| Thundermail (webmail Pro) | Tiene *scheduled send* y nuevos atajos, **pero solo en la web, no en escritorio** |
| API de extensiones | Rica: `messages`, `messages.tags`, `compose` (send/save, `onBeforeSend`, `onAfterSend`), `mailTabs`, `messageDisplay`, `menus`, `folders`, `alarms`, `commands` |

Ninguna fuente oficial menciona para escritorio: snooze, programar envío, deshacer envío,
bandeja dividida, screener, recordatorios de seguimiento, baja masiva de suscripciones,
detección de píxeles espía, asistente de IA, plantillas con variables o paleta de comandos.
En los foros de Mozilla (connect.mozilla.org) piden snooze, programar envío y traducción
como funciones nativas, y hay usuarios que dejan Thunderbird por no tenerlas.

## 2. Qué ofrecen los clientes de referencia

Superhuman, Spark, HEY, Gmail, Outlook (Copilot), Shortwave, Notion Mail y Apple Mail:

| Función | Superhuman | Spark | HEY | Gmail | Outlook | Apple Mail | **Thunderbird 161** |
|---|---|---|---|---|---|---|---|
| Snooze | ✅ | ✅ | ✅ (Set aside) | ✅ | ✅ | ✅ | ❌ |
| Programar envío | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ (solo cola manual de "Enviar más tarde") |
| Deshacer envío | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Recordatorio "si no responden" | ✅ | ✅ | ❌ | ✅ (nudges) | ✅ | ✅ (Follow up) | ❌ |
| Bandeja dividida / categorías | ✅ Split Inbox | ✅ Smart Inbox | ✅ Imbox/Feed/Paper Trail | ✅ pestañas | ✅ Focused | ✅ categorías | ❌ (solo etiquetas manuales y filtros) |
| Screener de remitentes nuevos | parcial | ✅ Gatekeeper | ✅ Screener | ❌ | ❌ | ❌ | ❌ |
| Baja masiva de suscripciones | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Aviso de píxeles espía | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ (Privacy Protection) | parcial (bloquea contenido remoto, sin informe) |
| IA: resumen, borrador, corrección, traducción, respuestas rápidas | ✅ | ✅ | ❌ | ✅ Gemini | ✅ Copilot | ✅ Apple Intelligence | ❌ |
| Plantillas / snippets con variables | ✅ | ✅ | ❌ | parcial | ✅ | ❌ | parcial (plantillas sin variables) |
| Paleta de comandos (Cmd+K) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

## 3. Definición: qué cubre la extensión

**Thunder Lightning** es una MailExtension Manifest V3 (TB ≥ 128) con 11 módulos.
Cada módulo tiene **interruptor propio** y todos sus parámetros están en Opciones.
La página de Opciones se genera desde un único esquema (`extension/modules/settings-schema.js`),
así que ningún ajuste se queda fuera de la interfaz.

| # | Módulo | Qué hace | APIs de Thunderbird |
|---|---|---|---|
| 1 | **Snooze** | Saca el mensaje de la bandeja y lo devuelve en la fecha indicada (sin leer, marcado, etiquetado y con aviso). Lo devuelve antes si llega una respuesta al hilo | `messages.move`, `alarms`, `folders.create`, `onNewMailReceived` |
| 2 | **Programar envío** | Guarda el borrador y lo envía a la hora fijada. Reintenta si falla y decide qué hacer con los envíos perdidos si Thunderbird estaba cerrado | `compose.saveMessage`, `compose.beginNew(draft)`, `compose.sendMessage` |
| 3 | **Deshacer envío** | Retiene el envío N segundos con una ventana de cuenta atrás y botones "Deshacer" y "Enviar ya" | `compose.onBeforeSend` (cancelación asíncrona) |
| 4 | **Seguimiento** | "Avísame si no responden en N días". Detecta las respuestas por `In-Reply-To`/`References` y por asunto, y al vencer avisa, etiqueta o prepara un borrador de recordatorio | `compose.onAfterSend`, `messages.query`, `messages.getHeaders` |
| 5 | **Bandeja dividida** | Clasifica el correo entrante en Importante, Newsletters, Notificaciones, Recibos, Calendario y categorías propias. Usa VIP, cabeceras `List-*` y `Precedence`, remitentes no-reply, palabras clave, dominios y reglas JSON. Las vistas se cambian con un clic | `messages.tags`, `mailTabs.setQuickFilter` |
| 6 | **Screener** | Los remitentes nuevos quedan en espera hasta que los apruebas. Los bloqueados se mueven, archivan, marcan como leídos o van a la papelera. Los destinatarios a los que escribes se aprueban solos | `messages.move/delete/archive`, `storage` |
| 7 | **Baja de suscripciones** | Analiza `List-Unsubscribe` agrupando por remitente. Hace la baja de un clic (RFC 8058) o por URL o mailto, y después archiva o borra todo lo de ese remitente | `fetch` (permiso opcional), `compose`, `windows.openDefaultBrowser` |
| 8 | **Anti-tracking** | Detecta píxeles espía y enlaces con rastreo, muestra un contador en la barra del mensaje y el detalle de lo encontrado | `messageDisplay.onMessagesDisplayed`, `messages.getFull` |
| 9 | **Asistente IA** | Resumen del mensaje y del hilo, respuestas rápidas, redacción de respuestas por instrucción, mejorar, corregir, acortar, cambiar el tono, traducir y extraer tareas. Proveedores: **Claude** (API de Anthropic), **Apple Intelligence** (en el dispositivo o Private Cloud Compute, mediante un helper Swift nativo) y **Ollama** (local). Todas las instrucciones del sistema son editables | `compose.*`, `runtime.sendNativeMessage` |
| 10 | **Snippets** | Plantillas con variables (`{{to.firstName}}`, `{{me.name}}`, `{{date}}`, `{{ask:Precio}}`…) que se insertan desde la barra de redacción | `compose.get/setComposeDetails` |
| 11 | **Paleta de comandos** | Cmd/Ctrl+Shift+L: búsqueda difusa de acciones, carpetas, vistas, snippets y funciones de IA | `commands`, `action` popup |

Además: un **panel de control** con pestañas para lo pospuesto, lo programado, los seguimientos,
las suscripciones y el screener; menús contextuales en la lista de mensajes; y atajos de teclado
reconfigurables.

### Fuera de alcance (y por qué)

- **Vista de conversación nativa**: depende de Panorama, que está en el core de Thunderbird. Una extensión no puede sustituir la lista de mensajes.
- **Sincronizar el snooze o los envíos programados con otros dispositivos**: viven en el Thunderbird local. Para enviar a la hora fijada, Thunderbird tiene que estar abierto (lo que se pierda se recupera según el ajuste "envíos perdidos").
- **Siri**: Thunderbird no publica App Intents ni diccionario AppleScript. Una integración seria necesitaría un helper con App Intents que se comunique con la extensión mediante el host nativo. Queda como fase 2.
- **Writing Tools de macOS en el editor de Thunderbird**: dependen de que Gecko las soporte en sus campos de texto; una extensión no puede activarlas. Este hueco lo cubre el proveedor Apple Intelligence del módulo 9.

## 4. Privacidad

- Nada sale del equipo salvo la IA en la nube (Claude, o Apple PCC) y las bajas por HTTP, y ambas se pueden desactivar.
- La opción "confirmar antes de enviar contenido a la nube" está activada por defecto.
- Por defecto, si un correo supera el máximo de caracteres para la IA, se avisa en lugar de recortarlo en silencio.
- La API key se guarda en `storage.local` del perfil de Thunderbird.
