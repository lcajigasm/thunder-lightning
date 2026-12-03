# ⚡ Thunder Lightning

[English](README.md) · **Español** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh.md)

**Las funciones de los principales clientes de correo de hoy (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail…), en Thunderbird.** Puedes activar o desactivar cada función y configurarla al detalle desde las opciones del complemento.

Thunder Lightning es una MailExtension de Thunderbird (Thunderbird 128 o posterior, Manifest V3).

La interfaz está disponible en **11 idiomas**: inglés, español, francés, alemán, italiano, portugués, neerlandés, polaco, ruso, japonés y chino simplificado. Sigue por defecto el idioma de Thunderbird y puedes cambiarlo en *Opciones › General › Idioma de la interfaz*. En la primera instalación, los nombres de carpetas y etiquetas y los snippets de ejemplo también se crean en ese idioma.

Sitio web: <https://lcajigasm.github.io/thunder-lightning/es/>

<p align="center">
  <img src="docs/screenshots/es/command-palette.png" alt="Paleta de comandos filtrando acciones de posponer" width="420">
  <img src="docs/screenshots/es/message-ai-summary.png" alt="Panel del mensaje con un resumen de IA, posponer, baja de suscripción e informe de rastreadores" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/es/options.png" alt="Página de opciones: cada función se puede desactivar y configurar" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/es/packs.png" alt="Packs: haz que Thunderbird funcione como Gmail, Outlook, Apple Mail, HEY, Spark y más" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/es/insights.png" alt="Estadísticas: volumen de correo, horas con más actividad, categorías, principales remitentes y tiempos de respuesta" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/es/ai-labels.png" alt="Etiquetas de IA: Por responder, Informativo, Reunión, Marketing y Venta en frío, cada una con lo que significa y lo que hace" width="860">
</p>

Hay más capturas en [docs/screenshots](docs/screenshots), con cada interfaz traducida en su propia carpeta (por ejemplo [docs/screenshots/es](docs/screenshots/es) o [docs/screenshots/de](docs/screenshots/de)).

## Funciones

| Módulo | Qué hace |
|---|---|
| **Paleta de comandos** (`Ctrl+Shift+L`) | Búsqueda aproximada entre todas las acciones, además de ir a una carpeta, filtrar por categoría y ver las acciones recientes. |
| **Snooze** | Oculta mensajes hasta la hora que elijas. Puedes escoger un preajuste, escribir una fecha en lenguaje natural ("mañana 9:30", "viernes", "en 3 días") o elegirla en un calendario. Los mensajes vuelven antes si alguien responde y pueden moverse a una carpeta o solo etiquetarse. |
| **Programar envío** | Programa un mensaje desde la ventana de redacción. Los envíos que se perdieron mientras Thunderbird estaba cerrado pueden enviarse, preguntarse u omitirse. |
| **Deshacer envío** | Una ventana de cuenta atrás configurable para cancelar un envío, con exclusiones por destinatario. |
| **Comprobaciones de envío** | Revisa cada mensaje antes de que salga, como MailTips de Outlook: un adjunto mencionado pero ausente (en 11 idiomas), un asunto o cuerpo vacío, destinatarios fuera de tu organización, demasiados destinatarios (con la sugerencia de usar Cco), palabras sobre las que quieres que te avisen y marcadores sin rellenar como `[NOMBRE]` o `TODO`. Tú eliges *Volver y editar* o *Enviar de todos modos*. |
| **Recordatorios de seguimiento** | Si nadie responde en N días (opcionalmente laborables), te avisa, etiqueta o marca el mensaje, o redacta un recordatorio (opcionalmente escrito por la IA). |
| **Pasos rápidos** | Macros al estilo Outlook: un clic o una entrada de la paleta ejecuta varias acciones sobre los mensajes seleccionados (marcar como leído, destacar, etiquetar, categoría, mover, copiar, archivar, papelera, posponer, silenciar, responder con un snippet, reenviar, aprobar o bloquear al remitente). Se incluyen cuatro y puedes añadir los tuyos. |
| **Silenciar conversación** | Al estilo Gmail: las respuestas nuevas de una conversación silenciada se marcan como leídas y se archivan (o se envían a la papelera) para que nunca lleguen a la bandeja de entrada. Opcionalmente deja de silenciarse cuando un mensaje va dirigido solo a ti. |
| **Enviar y archivar** | Archiva el mensaje original al responderlo, como *Enviar y archivar* de Gmail o *Mark done* de Superhuman. Desactivado por defecto. |
| **Limpiar remitente** | Archiva, marca como leído o envía a la papelera todo lo del remitente seleccionado de una sola vez, conservando los mensajes destacados. |
| **Limpieza automática** | Reglas que ordenan la bandeja de entrada por sí solas, como Sweep de Outlook: por ejemplo, archivar boletines tras 14 días o marcar como leídas las notificaciones tras 7. Las reglas filtran por categoría, remitente, asunto, antigüedad y estado de lectura, y puedes previsualizarlas antes de ejecutarlas. |
| **Bandeja dividida** | Clasifica el correo en Importantes, Boletines, Notificaciones, Recibos, Calendario y tus propias categorías. Las categorías personalizadas usan reglas sobre remitente, destinatario, asunto, cabeceras o expresiones regulares. |
| **Screener** | Los remitentes nuevos esperan tu aprobación. Permítelos o bloquéalos, e inicializa la lista de permitidos a partir de tu carpeta de enviados. |
| **Baja de suscripciones** | Baja con un clic (RFC 8058), por mailto o abriendo la página web, con un panel de suscripciones y acciones posteriores. |
| **Detección de rastreadores** | Marca los píxeles de seguimiento y los enlaces rastreados de los mensajes que abres. |
| **Snippets** | Plantillas con variables (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Hora\|10:00}}`…) y atajos. |
| **Estadísticas** | Estadísticas locales: correo recibido y enviado por día, horas y días de la semana con más actividad, correo por categoría, principales remitentes, destinatarios y dominios, y tu tiempo de respuesta mediano. |
| **Notificaciones inteligentes** | Avisos de correo nuevo con la foto o las iniciales del remitente, el tipo de correo (🔴 requiere tu atención, 👤 personal, 📅 invitación, 🛡 remitente nuevo, 🧾 recibo, 🔔 aviso automático, 📰 boletín, ⚠️ spam, con el motivo: hace una pregunta, pide algo, VIP…) y un extracto o un resumen de IA. Elige qué tipos te avisan, agrupa ráfagas en una sola notificación y haz clic para abrir el mensaje. Las **horas de silencio** retienen los avisos durante un intervalo (y los fines de semana), dejan pasar a los VIP o el correo urgente y muestran un resumen al terminar. Mientras están activas, sustituyen al aviso propio de Thunderbird. |
| **Packs** | Configuraciones listas para usar que hacen que Thunderbird funcione como otro cliente con un clic: *Velocidad y teclado* (Superhuman), *Gmail*, *Outlook*, *Apple Mail*, *HEY*, *Spark*, *Privacidad ante todo* (Proton Mail, Tuta) y *Concentración tranquila*. Cada pack cambia los ajustes de Thunderbird y los de Thunder Lightning; puedes previsualizar todos los cambios antes y deshacer el último pack. |
| **Ajustes de Thunderbird** | Unas 60 opciones propias de Thunderbird (diseño, estilo de lista, densidad, conversaciones, marcar como leído, posición de la respuesta, formato de envío, avisos de correo nuevo, contenido remoto, confirmaciones de lectura, spam, archivo…) reunidas en una página de las opciones del complemento. |
| **Asistente IA** | Resume mensajes y conversaciones, sugiere respuestas rápidas, redacta respuestas, y mejora, corrige, acorta, cambia el tono o traduce tu texto. También puede extraer tareas. Todos los prompts se pueden editar. |
| **Etiquetas con IA** | La IA lee cada correo nuevo y le pone una de tus etiquetas: *Por responder*, *Informativo*, *Reunión*, *Marketing* y *Venta en frío* vienen incluidas. Escribe tus propias etiquetas con una descripción de cuándo usar cada una, y elige si una etiqueta también marca el correo como leído o lo archiva. Desactivado por defecto. El correo nuevo solo lo etiquetan Apple Intelligence en el dispositivo u Ollama, salvo que permitas un proveedor en la nube. También puedes etiquetar los mensajes seleccionados, o la bandeja de entrada de esta semana, desde el menú contextual o la paleta de comandos. |

También hay un **panel** con pestañas de pospuestos, programados, seguimiento, suscripciones, screener, silenciados, limpieza y estadísticas, un **editor de atajos de teclado** y la **importación/exportación** de ajustes. Cada función tiene su propio interruptor y unos 300 ajustes (incluidos los de Thunderbird) están en la página de opciones.

### Rendimiento

Varias funciones miran el mismo mensaje nuevo con milisegundos de diferencia. Las cabeceras, los cuerpos y tus propias direcciones se guardan en pequeñas cachés de corta duración, de modo que cada mensaje nuevo se lee una vez en lugar de una por función, y solo se carga el diccionario del idioma en uso.

## Instalación

- **Desde GitHub, con actualizaciones automáticas a través de GitHub:** descarga `thunder-lightning-<version>.xpi` de la [última release](../../releases/latest). En Thunderbird, abre *Complementos y temas* → ⚙️ → *Instalar complemento desde archivo…*

  > **La versión que descargas de GitHub se actualiza sola a través de GitHub.** Thunderbird comprueba la última release de GitHub aproximadamente una vez al día e instala las versiones nuevas por su cuenta. Para comprobarlo al momento, abre *Complementos y temas* → ⚙️ → *Buscar actualizaciones*.

  Copias que no se actualizan solas: un `-atn.xpi` tomado de una release hasta la 1.5.0 (esa build es solo para addons.thunderbird.net) y las versiones hasta la 1.3.1. Si tienes una de ellas, instala a mano una vez el `.xpi` de GitHub y a partir de entonces se mantiene actualizado solo.
- **Desde addons.thunderbird.net** (cuando esté publicado): busca "Thunder Lightning". Esa copia recibe sus actualizaciones de addons.thunderbird.net.

### Proveedores de IA (opcional; la IA está desactivada por defecto)

- **Claude (API de Anthropic):** pega tu clave de API en las opciones. El modelo por defecto es `claude-opus-5-5` y puedes cambiarlo.
- **Ollama:** indica la URL del servidor (por defecto `http://localhost:11434`) y concede el permiso del host desde las opciones.
- **Apple Intelligence (macOS 26+, Apple silicon):** se ejecuta en el dispositivo con FoundationModels a través de un pequeño asistente nativo:

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  Para quitarlo, ejecuta `sh native/apple-intelligence/uninstall.sh`. Apple solo permite Private Cloud Compute a las apps firmadas con un entitlement de Apple, así que el asistente usa el modelo del dispositivo.

### Packs y ajustes de Thunderbird

Las WebExtensions no pueden cambiar las preferencias propias de Thunderbird, así que Thunder Lightning incluye una pequeña **API experiment** (`extension/experiments/tlPrefs/`) que lee y escribe una lista fija de preferencias permitidas, y nada más. La lista coincide con el catálogo de `extension/modules/tbprefs-catalog.js` (lo comprueba un test). Como el complemento contiene un experiment, Thunderbird pide acceso completo al instalarlo.

Al aplicar un pack se guarda una instantánea de cada valor que cambia; *Opciones › Packs › Deshacer* los restaura. *Opciones › Ajustes de Thunderbird › Restaurar los valores por defecto de Thunderbird* restablece todas las preferencias del catálogo. Las preferencias bloqueadas por un administrador nunca se modifican. Algunos cambios (por ejemplo, las conversaciones en carpetas nuevas) solo se aplican a las carpetas que se abran después o tras reiniciar.

## Desarrollo

```bash
npm ci
npm test             # unit + integration tests (mocked Thunderbird APIs)
npm run lint         # web-ext lint (on a copy without experiment_apis) + experiment checks
npm run build        # rebuilds vendor/anthropic.mjs, runs the tests and creates dist/*.xpi and dist/updates.json
```

- CI: [.github/workflows/ci.yml](.github/workflows/ci.yml) ejecuta el lint, los tests (Node 24 y 26), la comprobación de reproducibilidad del SDK incluido y el empaquetado en cada pull request y en cada push a `main`.
- `extension/`: el complemento (MV3). Todos los ajustes y la página de opciones se generan a partir de un único esquema, `extension/modules/settings-schema.js`.
- `extension/modules/packs.js`: los packs. `extension/modules/tbprefs-catalog.js`: las preferencias de Thunderbird que se muestran en las opciones, que deben coincidir con la lista `ALLOWED` de `extension/experiments/tlPrefs/implementation.js`.
- `extension/vendor/anthropic.mjs`: el `@anthropic-ai/sdk` oficial, empaquetado con esbuild y sin minificar (consulta [docs/ATN.md](docs/ATN.md)).
- `tests/preview/`: previsualiza cada página de la interfaz en un navegador normal, con un Thunderbird simulado. Ejecuta `python3 -m http.server 8765` y abre `/tests/preview/`.
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js`: cadenas fuente en inglés con un diccionario por idioma (es, fr, de, it, pt, nl, pl, ru, ja, zh), cargado bajo demanda. `<lang>-defaults.js` contiene los nombres localizados de carpetas y etiquetas y los snippets de ejemplo. `tests/i18n-coverage.test.js` falla si alguna cadena carece de traducción en cualquier idioma o si una traducción pierde un `{placeholder}`.
- `scripts/screenshots.mjs`: regenera `docs/screenshots/` a partir de la previsualización con Chrome headless (`node scripts/screenshots.mjs`, o `--lang=de` para `docs/screenshots/de/`).
- `docs/`: el sitio web (GitHub Pages), con una página por idioma (`docs/index.html`, `docs/<lang>/index.html`).
- `docs/RESEARCH.md`: la investigación inicial y la definición de cada módulo.

### Publicar una versión

1. Sube la versión en `extension/manifest.json`, `package.json` y `package-lock.json`, y fusiónala en `main`.
2. Publica una release de GitHub cuyo tag sea esa versión (`v1.3.0` o `1.3.0`).
3. El [workflow de Release](.github/workflows/release.yml) comprueba que el tag coincide con la versión, ejecuta el lint y los tests, genera los archivos siguientes y los adjunta a la release:
   - `thunder-lightning-<version>.xpi`: la build de GitHub, el único `.xpi` de la release. Su manifest recibe un `update_url` que apunta a `releases/latest/download/updates.json`, de modo que las instalaciones se actualizan solas a través de GitHub.
   - `updates.json`: el manifest de actualizaciones que leen esas instalaciones (versión, enlace de descarga y hash SHA-256 del `.xpi`). Como se lee de la *última* release, no marques una release como pre-release ni como borrador si debe llegar a ellas.
   - `thunder-lightning-<version>-atn-submission.zip`: lo que se sube a addons.thunderbird.net, es decir, el `-atn.xpi` (el mismo complemento sin `update_url`) y el archivo de código fuente para sus revisores. Va comprimido en un zip para que nadie instale el `-atn.xpi` por error, porque esa build nunca se actualiza sola.

   Para regenerar los archivos de una release existente, ejecuta el workflow a mano desde la pestaña *Actions* con su tag.

## Privacidad

Todo se ejecuta en local. El contenido del correo solo se envía a un servicio externo si **tú** activas el asistente IA con un proveedor en la nube. Por defecto, el complemento pide confirmación antes de hacerlo. Consulta [PRIVACY.md](PRIVACY.md).

## Licencia

[MPL-2.0](LICENSE)
