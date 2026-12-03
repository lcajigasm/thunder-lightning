// Portuguese (Brazil) values for user-visible *data* defaults (folder/tag names, sample snippets…), applied
// once on first install when the UI language is Portuguese. Keys are settings keys.
export default {
  "snooze.folderName": "Adiados",
  "snooze.tagName": "Adiado",
  "snooze.returnTagName": "Voltou",
  "followUp.tagName": "Sem resposta",
  "followUp.nudgeText": "Olá {{to.firstName}},\n\nEstou escrevendo para retomar esta mensagem. Você conseguiu dar uma olhada?\n\nObrigado,\n{{me.firstName}}",
  "split.cat.important.name": "Importantes",
  "split.cat.notifications.name": "Notificações",
  "split.cat.receipts.name": "Recibos",
  "split.cat.calendar.name": "Calendário",
  "screener.tagName": "Para triagem",
  "screener.blockedFolderName": "Descartados",
  "tracking.tagName": "Rastreado",
  "snippets.items": [
    {
      "name": "Agradecimento",
      "trigger": "obg",
      "body": "Olá {{to.firstName}},\n\nMuito obrigado pela sua mensagem. Vou analisar e retorno até {{date+2d}}.\n\nAbraço,\n{{me.firstName}}"
    },
    {
      "name": "Agendar uma conversa",
      "trigger": "call",
      "body": "Olá {{to.firstName}},\n\nVocê teria disponibilidade para uma conversa de {{ask:Duração|30 min}} esta semana? Sugira um horário e combinamos.\n\nObrigado,\n{{me.firstName}}"
    },
    {
      "name": "Acompanhamento",
      "trigger": "fu",
      "body": "Olá {{to.firstName}},\n\nEstou escrevendo para retomar minha mensagem anterior. Você conseguiu dar uma olhada?\n\nAbraço,\n{{me.firstName}}"
    }
  ],
  "aiLabels.labels": [
    {
      "id": "respond",
      "name": "Para responder",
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
      "name": "Reunião",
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
      "name": "Prospecção fria",
      "color": "#64748b",
      "description": "Unsolicited sales or recruiting outreach from someone the user does not know.",
      "markRead": false,
      "archive": false
    }
  ],
};
