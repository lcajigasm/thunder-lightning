// Dutch values for user-visible *data* defaults (folder/tag names, sample snippets…), applied
// once on first install when the UI language is Dutch. Keys are settings keys.
export default {
  "snooze.folderName": "Uitgesteld",
  "snooze.tagName": "Uitgesteld",
  "snooze.returnTagName": "Terug",
  "followUp.tagName": "Geen antwoord",
  "followUp.nudgeText": "Hallo {{to.firstName}},\n\nIk kom even terug op mijn bericht. Heb je al de gelegenheid gehad om ernaar te kijken?\n\nBedankt,\n{{me.firstName}}",
  "split.cat.important.name": "Belangrijk",
  "split.cat.newsletters.name": "Nieuwsbrieven",
  "split.cat.notifications.name": "Meldingen",
  "split.cat.receipts.name": "Bonnen",
  "split.cat.calendar.name": "Agenda",
  "screener.tagName": "Te beoordelen",
  "screener.blockedFolderName": "Afgewezen",
  "tracking.tagName": "Gevolgd",
  "snippets.items": [
    {
      "name": "Bedankt",
      "trigger": "bd",
      "body": "Hallo {{to.firstName}},\n\nBedankt voor je bericht. Ik kijk ernaar en laat je vóór {{date+2d}} iets weten.\n\nMet vriendelijke groet,\n{{me.firstName}}"
    },
    {
      "name": "Een gesprek inplannen",
      "trigger": "call",
      "body": "Hallo {{to.firstName}},\n\nZou een gesprek van {{ask:Duur|30 min}} deze week schikken? Stel gerust een moment voor, dan plannen we het in.\n\nBedankt,\n{{me.firstName}}"
    },
    {
      "name": "Opvolging",
      "trigger": "fu",
      "body": "Hallo {{to.firstName}},\n\nIk kom even terug op mijn vorige bericht. Heb je er al naar kunnen kijken?\n\nMet vriendelijke groet,\n{{me.firstName}}"
    }
  ],
};
