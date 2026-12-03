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
  "aiLabels.labels": [
    {
      "id": "respond",
      "name": "Por responder",
      "color": "#ef4444",
      "description": "A person is asking the user a direct question or for a reply, a decision or an action.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "fyi",
      "name": "Informativo",
      "color": "#3b82f6",
      "description": "Information from a person or team that the user should know about but does not need to answer.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "meeting",
      "name": "Reunión",
      "color": "#8b5cf6",
      "description": "Scheduling: meeting invitations, time proposals, reschedules, calendar updates.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "marketing",
      "name": "Marketing",
      "color": "#f59e0b",
      "description": "Promotions, sales, newsletters and other bulk marketing.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "cold",
      "name": "Venta en frío",
      "color": "#64748b",
      "description": "Unsolicited sales or recruiting outreach from someone the user does not know.",
      "markRead": false,
      "archive": false
    }
  ],
};
