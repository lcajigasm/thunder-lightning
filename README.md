# ⚡ Thunder Lightning

**Las funciones de los clientes de correo "de vanguardia" (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail…), dentro de Thunderbird.** Cada función se puede activar o desactivar y configurar al detalle desde las opciones del complemento.

> *English:* A Thunderbird MailExtension (TB ≥ 128, Manifest V3) that adds snooze, send later, undo send, follow-up reminders, split inbox, a HEY-style screener, one-click unsubscribe, tracker detection, snippets, a command palette and an AI assistant (Claude, on-device Apple Intelligence or Ollama). Every feature can be turned on or off and is configurable in detail.

## Funciones

| Módulo | Qué hace |
|---|---|
| **Paleta de comandos** (`Ctrl+Shift+L`) | Búsqueda difusa de todas las acciones, ir a carpeta, filtrar por categoría, acciones recientes. |
| **Posponer (snooze)** | Oculta mensajes hasta una fecha. Ofrece presets, lenguaje natural («mañana 9:30», «viernes», «en 3 días») y vuelta anticipada si llega una respuesta. Puede mover a una carpeta o solo etiquetar. |
| **Envío programado** | Programa el envío desde la ventana de redacción. Gestiona los envíos que se perdieron con Thunderbird cerrado (enviar, preguntar u omitir). |
| **Deshacer envío** | Ventana de cuenta atrás configurable para cancelar un envío, con exclusiones por destinatario. |
| **Seguimientos** | Avisa si no te responden en N días (laborables opcionales): notifica, etiqueta, marca o prepara un borrador de recordatorio, también con IA. |
| **Bandeja dividida** | Clasifica en Importante, Newsletters, Notificaciones, Recibos, Calendario y categorías propias con reglas (de, para, asunto, cabeceras, regex). |
| **Screener** | Los remitentes nuevos esperan tu aprobación. Puedes permitirlos o bloquearlos, y sembrar la lista desde Enviados. |
| **Bajas de suscripción** | Baja en un clic (RFC 8058), por mailto o abriendo la web. Incluye un panel de remitentes y acciones posteriores. |
| **Detección de rastreadores** | Marca píxeles espía y enlaces con rastreo en los mensajes que abres. |
| **Snippets** | Plantillas con variables (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Hora\|10:00}}`…) y atajos. |
| **Asistente IA** | Resume mensajes e hilos, propone respuestas rápidas, redacta respuestas, mejora, corrige, acorta, cambia el tono, traduce y extrae tareas. Los prompts se pueden editar. |

Además hay un **panel** con pospuestos, programados, seguimientos, suscripciones y screener, un **editor de atajos de teclado** y la opción de **exportar o importar** la configuración.

## Instalación

- **Desde addons.thunderbird.net** (cuando esté publicado): busca "Thunder Lightning".
- **Manual:** descarga el `.xpi` de la página de [Releases](../../releases) y, en Thunderbird, abre *Complementos y temas* → ⚙️ → *Instalar complemento desde archivo…*

### Proveedores de IA (opcionales; la IA viene desactivada)

- **Claude (API de Anthropic):** pega tu API key en las opciones. El modelo por defecto es `claude-opus-5-5` y se puede cambiar.
- **Ollama:** indica la URL (por defecto `http://localhost:11434`) y concede el permiso de acceso desde las opciones.
- **Apple Intelligence (macOS 26+, Apple Silicon):** se ejecuta en el dispositivo con FoundationModels a través de un pequeño helper nativo:

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  Para desinstalarlo, usa `sh native/apple-intelligence/uninstall.sh`. Private Cloud Compute requiere una app firmada con el entitlement de Apple, así que el helper usa el modelo en el dispositivo.

## Desarrollo

```bash
npm ci
npm test             # tests unitarios + integración (mock de la API de Thunderbird)
npm run lint         # web-ext lint
npm run build        # regenera vendor/anthropic.mjs, ejecuta los tests y crea dist/*.xpi
```

- `extension/`: el complemento (MV3). Los ajustes se generan a partir de un único esquema, `extension/modules/settings-schema.js`.
- `extension/vendor/anthropic.mjs`: el SDK oficial `@anthropic-ai/sdk` empaquetado con esbuild, sin minificar (consulta [docs/ATN.md](docs/ATN.md)).
- `tests/preview/`: vista previa de las páginas de la interfaz en un navegador con un Thunderbird simulado (`python3 -m http.server 8765` y luego abre `/tests/preview/`).
- `docs/INVESTIGACION.md`: investigación inicial y definición de los módulos.

## Privacidad

Todo funciona en local. El complemento solo envía contenido de correo a un servicio externo si **tú** activas la IA con un proveedor en la nube, y por defecto pide confirmación antes de hacerlo. Más detalles en [PRIVACY.md](PRIVACY.md).

## Licencia

[MPL-2.0](LICENSE)
