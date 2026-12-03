// French values for user-visible *data* defaults (folder/tag names, sample snippets…), applied
// once on first install when the UI language is French. Keys are settings keys.
export default {
  "snooze.folderName": "Reportés",
  "snooze.tagName": "Reporté",
  "snooze.returnTagName": "De retour",
  "followUp.tagName": "Sans réponse",
  "followUp.nudgeText": "Bonjour {{to.firstName}},\n\nJe me permets de revenir vers vous au sujet de ce message. Avez-vous pu y jeter un œil ?\n\nMerci,\n{{me.firstName}}",
  "split.cat.important.name": "Important",
  "split.cat.notifications.name": "Notifications",
  "split.cat.receipts.name": "Reçus",
  "split.cat.calendar.name": "Calendrier",
  "screener.tagName": "À filtrer",
  "screener.blockedFolderName": "Écartés",
  "tracking.tagName": "Suivi",
  "snippets.items": [
    {
      "name": "Merci",
      "trigger": "mrc",
      "body": "Bonjour {{to.firstName}},\n\nMerci beaucoup pour votre message. Je le regarde et je reviens vers vous avant le {{date+2d}}.\n\nCordialement,\n{{me.firstName}}"
    },
    {
      "name": "Planifier un appel",
      "trigger": "call",
      "body": "Bonjour {{to.firstName}},\n\nSeriez-vous disponible pour un appel de {{ask:Durée|30 min}} cette semaine ? Proposez-moi un créneau et nous le planifierons.\n\nMerci,\n{{me.firstName}}"
    },
    {
      "name": "Relance",
      "trigger": "rel",
      "body": "Bonjour {{to.firstName}},\n\nJe reviens vers vous au sujet de mon message précédent. Avez-vous pu le consulter ?\n\nCordialement,\n{{me.firstName}}"
    }
  ],
  "aiLabels.labels": [
    {
      "id": "respond",
      "name": "À répondre",
      "color": "#ef4444",
      "description": "A person is asking the user a direct question or for a reply, a decision or an action.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "fyi",
      "name": "Pour info",
      "color": "#3b82f6",
      "description": "Information from a person or team that the user should know about but does not need to answer.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "meeting",
      "name": "Réunion",
      "color": "#8b5cf6",
      "description": "Scheduling: meeting invitations, time proposals, reschedules, calendar updates.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "marketing",
      "name": "Promotions",
      "color": "#f59e0b",
      "description": "Promotions, sales, newsletters and other bulk marketing.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "cold",
      "name": "Prospection",
      "color": "#64748b",
      "description": "Unsolicited sales or recruiting outreach from someone the user does not know.",
      "markRead": false,
      "archive": false
    }
  ],
};
