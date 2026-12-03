// Italian values for user-visible *data* defaults (folder/tag names, sample snippets…), applied
// once on first install when the UI language is Italian. Keys are settings keys.
export default {
  "snooze.folderName": "Posticipati",
  "snooze.tagName": "Posticipato",
  "snooze.returnTagName": "Tornato",
  "followUp.tagName": "Senza risposta",
  "followUp.nudgeText": "Ciao {{to.firstName}},\n\nti scrivo per riprendere questo messaggio. Hai avuto modo di dargli un'occhiata?\n\nGrazie,\n{{me.firstName}}",
  "split.cat.important.name": "Importanti",
  "split.cat.newsletters.name": "Newsletter",
  "split.cat.notifications.name": "Notifiche",
  "split.cat.receipts.name": "Ricevute",
  "split.cat.calendar.name": "Calendario",
  "screener.tagName": "Da vagliare",
  "screener.blockedFolderName": "Scartati",
  "tracking.tagName": "Tracciato",
  "snippets.items": [
    {
      "name": "Grazie",
      "trigger": "gr",
      "body": "Ciao {{to.firstName}},\n\ngrazie mille per il tuo messaggio. Lo guardo e ti rispondo entro il {{date+2d}}.\n\nA presto,\n{{me.firstName}}"
    },
    {
      "name": "Fissare una chiamata",
      "trigger": "call",
      "body": "Ciao {{to.firstName}},\n\nti va bene una chiamata di {{ask:Durata|30 min}} questa settimana? Proponi pure un orario e la fissiamo.\n\nGrazie,\n{{me.firstName}}"
    },
    {
      "name": "Sollecito",
      "trigger": "fu",
      "body": "Ciao {{to.firstName}},\n\nti scrivo per riprendere il mio messaggio precedente. Sei riuscito a darci un'occhiata?\n\nA presto,\n{{me.firstName}}"
    }
  ],
};
