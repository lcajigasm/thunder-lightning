// English → Spanish strings for the core area. Keys must match the English source text exactly.
export default {
  // ---- shared
  "(no subject)": "(sin asunto)",
  "Invalid date": "Fecha no válida",
  "Error": "Error",

  // ---- snooze presets (util.js)
  "Later": "Más tarde",
  "This evening": "Esta tarde",
  "Tomorrow": "Mañana",
  "Next workday": "Próxima jornada",
  "This weekend": "Fin de semana",
  "Next week": "La semana que viene",
  "In {n} min": "En {n} min",
  "In {n} h": "En {n} h",
  "In {n} days": "En {n} días",
  "In {n} weeks": "En {n} semanas",
  "In {n} months": "En {n} meses",
  "In 1 day": "En 1 día",
  "In 1 week": "En 1 semana",
  "In 1 month": "En 1 mes",

  // ---- menus (background.js)
  "⏰ Snooze": "⏰ Posponer",
  "Pick a date…": "Elegir fecha…",
  "🗂 Move to category": "🗂 Mover a categoría",
  "No category": "Sin categoría",
  "Approve sender": "Aprobar remitente",
  "Block sender": "Bloquear remitente",
  "🚫 Unsubscribe from this sender": "🚫 Darse de baja de este remitente",
  "✨ AI: summarize": "✨ IA: resumir",
  "Thunder Lightning: dashboard": "Thunder Lightning: panel",
  "Thunder Lightning: options": "Thunder Lightning: opciones",

  // ---- notifications (background.js)
  "Snoozed": "Pospuesto",
  "Until {when} · messages: {count}": "{count} mensaje(s) hasta {when}",
  "Category": "Categoría",
  "Sender approved": "Remitente aprobado",
  "Sender blocked": "Remitente bloqueado",

  // ---- snooze.js
  "Snooze is turned off in the options.": "El snooze está desactivado en las opciones.",
  "Invalid snooze date, or it is in the past.": "Fecha de snooze no válida o en el pasado.",
  "Reply in a snoozed thread": "Respuesta en un hilo pospuesto",
  "A message is back": "Ha vuelto un mensaje",

  // ---- sendLater.js
  "Send later is turned off in the options.": "Programar envío está desactivado en las opciones.",
  "Pick a time at least 1 minute in the future.": "Elige una hora al menos 1 minuto en el futuro.",
  "Add at least one recipient.": "Añade al menos un destinatario.",
  "Draft not found": "No se encuentra el borrador",
  "Draft not found (was it deleted or edited?)": "No se encuentra el borrador (¿se ha borrado o editado?)",
  "Scheduled send missed": "Envío programado no realizado",
  "\"{subject}\" stayed in Drafts because Thunderbird was closed.": "\"{subject}\" se quedó en borradores porque Thunderbird estaba cerrado.",
  "Scheduled send pending": "Envío programado pendiente",
  "\"{subject}\" was not sent on time. Open it in the dashboard to send or cancel it.": "\"{subject}\" no se envió a su hora. Ábrelo en el panel para enviarlo o cancelarlo.",
  "Message sent": "Mensaje enviado",
  "Scheduled message failed to send": "Fallo al enviar mensaje programado",

  // ---- undoSend.js
  "Send on hold": "Envío retenido",
  "\"{subject}\" will be sent in {seconds} s. Open the palette to undo.": "\"{subject}\" se enviará en {seconds} s. Abre la paleta para deshacer.",

  // ---- followUp.js
  "No reply": "Sin respuesta",

  // ---- split.js
  "Split inbox is turned off.": "La bandeja dividida está desactivada.",
  "none": "ninguna",
  "No mail tab is open": "No hay una pestaña de correo abierta",
  "Unknown category": "Categoría desconocida",

  // ---- unsubscribe.js
  "The subscription manager is turned off.": "El gestor de suscripciones está desactivado.",
  "Turned off in the options": "Desactivado en opciones",
  "Your options allow no unsubscribe method for this sender.": "No hay un método de baja permitido por tus opciones para este remitente.",
  "{email}: unsubscribed (one click)": "{email}: baja completada (un clic)",
  "{email}: unsubscribe email sent": "{email}: correo de baja enviado",
  "{email}: review and send the unsubscribe email": "{email}: revisa y envía el correo de baja",
  "{email}: finish unsubscribing in the browser": "{email}: completa la baja en el navegador",

  // ---- tracking.js / detect.js
  "Thunder Lightning — tracking pixels: {pixels}, tracked links: {links}": "Thunder Lightning — {pixels} píxel(es) espía, {links} enlace(s) con rastreo",
  "tiny size": "tamaño diminuto",
  "hidden image": "imagen oculta",
  "tracking domain ({domain})": "dominio de tracking ({domain})",
  "redirect via {domain}": "redirección de {domain}",
  "parameters: {params}": "parámetros: {params}",

  // ---- snippets.js
  "Snippet not found": "Snippet no encontrado",

  // ---- ai/index.js
  "[Note: the input was truncated from {from} to {to} characters]": "[Aviso: la entrada se recortó de {from} a {to} caracteres]",
  "The content has {length} characters and exceeds the configured maximum ({max}). Raise it in Options › AI assistant or choose “Truncate and note it in the result”.":
    "El contenido tiene {length} caracteres y supera el máximo configurado ({max}). Súbelo en Opciones › Asistente IA o elige «Recortar y avisar en el resultado».",
  "The AI assistant is turned off in the options.": "El asistente IA está desactivado en las opciones.",
  "This AI feature is turned off in the options.": "Esta función de IA está desactivada en las opciones.",
  "Unknown action: {action}": "Acción desconocida: {action}",
  "Helper not available": "Helper no disponible",

  // ---- ai/anthropic.js
  "Missing Claude API key (Options › AI assistant).": "Falta la API key de Claude (Opciones › Asistente IA).",
  "Invalid Claude API key.": "API key de Claude no válida.",
  "This API key has no access to this model.": "La API key no tiene acceso a este modelo.",
  "Model not found: {model}": "Modelo no encontrado: {model}",
  "Claude usage limit reached. Try again in a moment.": "Límite de uso de Claude alcanzado. Inténtalo en un momento.",
  "Request rejected by the API: {message}": "Petición rechazada por la API: {message}",
  "Could not connect to the Claude API.": "No se pudo conectar con la API de Claude.",
  "Claude API error ({status}): {message}": "Error de la API de Claude ({status}): {message}",
  "Claude declined the request: {reason}.": "Claude ha declinado la petición: {reason}.",
  "Claude declined the request.": "Claude ha declinado la petición.",
  "[Response cut off: raise “Maximum output tokens” in the options]": "[Respuesta cortada: sube «Tokens máximos de salida» en las opciones]",

  // ---- ai/apple.js
  "Could not reach the Apple Intelligence helper (\"{host}\"). Install it with native/apple-intelligence/install.sh. Details: {details}":
    "No se pudo contactar con el helper de Apple Intelligence (\"{host}\"). Instálalo con native/apple-intelligence/install.sh. Detalle: {details}",
  "Apple Intelligence: {error}": "Apple Intelligence: {error}",
  "unknown error": "error desconocido",

  // ---- ai/ollama.js
  "Could not connect to Ollama at {url}. Is it running, and has access permission been granted? ({message})":
    "No se pudo conectar con Ollama en {url}. ¿Está en marcha y concedido el permiso de acceso? ({message})",
  "Ollama responded {status}: {body}": "Ollama respondió {status}: {body}"
};
