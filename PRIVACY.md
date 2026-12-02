# Política de privacidad / Privacy policy

## Español

Thunder Lightning **no recopila ni envía datos a sus autores** y no incluye analítica ni telemetría.

- **Datos locales:** los ajustes, la lista del screener y los mensajes pospuestos, programados o en seguimiento se guardan en el almacenamiento local de Thunderbird (`storage.local`) y nunca salen de tu equipo.
- **Asistente IA (desactivado por defecto):** solo cuando lo activas y ejecutas una acción, se envía el texto necesario (el mensaje, el hilo o el borrador) al proveedor que hayas elegido:
  - *Claude:* a `api.anthropic.com`, con tu propia API key, según la [política de privacidad de Anthropic](https://www.anthropic.com/legal/privacy). Por defecto, el complemento pide confirmación antes del primer envío de cada sesión.
  - *Apple Intelligence:* se procesa en tu Mac, en el dispositivo, mediante el helper nativo.
  - *Ollama:* se envía al servidor que configures (normalmente tu propio equipo).
- **Bajas de suscripción:** solo cuando pulsas *Darse de baja* se hace la petición que indica la cabecera `List-Unsubscribe` del remitente (un POST HTTPS de un clic, un correo o abrir la web).
- **Rastreadores:** el análisis se hace en local. El complemento no carga contenido remoto.

## English

Thunder Lightning **does not collect or transmit any data to its authors** and has no analytics or telemetry. Settings and state live in Thunderbird's local storage. Email content is sent to a third party only when you enable the AI assistant with a cloud provider (Anthropic) and run an action. By default the add-on asks for confirmation before the first request of each session. Apple Intelligence runs on-device, and Ollama talks to the server you configure. Unsubscribe requests go only to the URL or address in the sender's `List-Unsubscribe` header, and only when you click the button.
