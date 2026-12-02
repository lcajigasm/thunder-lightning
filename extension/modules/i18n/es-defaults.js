// Spanish values for user-visible *data* defaults (folder/tag names, sample snippets…), applied
// once on first install when the UI language is Spanish. Keys are settings keys.
export default {
  "snooze.folderName": "Pospuestos",
  "snooze.tagName": "Pospuesto",
  "snooze.returnTagName": "Ha vuelto",
  "followUp.tagName": "Sin respuesta",
  "followUp.nudgeText": "Hola {{to.firstName}},\n\nTe escribo para retomar este mensaje. ¿Has tenido ocasión de revisarlo?\n\nGracias,\n{{me.firstName}}",
  "split.cat.important.name": "Importante",
  "split.cat.notifications.name": "Notificaciones",
  "split.cat.receipts.name": "Recibos",
  "split.cat.calendar.name": "Calendario",
  "screener.tagName": "Por aprobar",
  "screener.blockedFolderName": "Descartados",
  "tracking.tagName": "Con rastreo",
  "snippets.items": [
    {
      "name": "Gracias",
      "trigger": "gr",
      "body": "Hola {{to.firstName}},\n\nMuchas gracias por tu mensaje. Lo reviso y te digo algo antes del {{date+2d}}.\n\nUn saludo,\n{{me.firstName}}"
    },
    {
      "name": "Agendar llamada",
      "trigger": "call",
      "body": "Hola {{to.firstName}},\n\n¿Te viene bien una llamada de {{ask:Duración|30 min}} esta semana? Propón un hueco y lo agendamos.\n\nGracias,\n{{me.firstName}}"
    },
    {
      "name": "Seguimiento",
      "trigger": "fu",
      "body": "Hola {{to.firstName}},\n\nTe escribo para retomar mi mensaje anterior. ¿Has podido revisarlo?\n\nUn saludo,\n{{me.firstName}}"
    }
  ],
};
