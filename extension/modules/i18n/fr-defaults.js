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
};
