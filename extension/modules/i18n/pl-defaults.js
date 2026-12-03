// Polish values for user-visible *data* defaults (folder/tag names, sample snippets…), applied
// once on first install when the UI language is Polish. Keys are settings keys.
export default {
  "snooze.folderName": "Odłożone",
  "snooze.tagName": "Odłożone",
  "snooze.returnTagName": "Wróciło",
  "followUp.tagName": "Bez odpowiedzi",
  "followUp.nudgeText": "Dzień dobry {{to.firstName}},\n\nwracam do tej wiadomości. Czy udało się Pani/Panu ją przejrzeć?\n\nPozdrawiam,\n{{me.firstName}}",
  "split.cat.important.name": "Ważne",
  "split.cat.newsletters.name": "Newslettery",
  "split.cat.notifications.name": "Powiadomienia",
  "split.cat.receipts.name": "Rachunki",
  "split.cat.calendar.name": "Kalendarz",
  "screener.tagName": "Do sprawdzenia",
  "screener.blockedFolderName": "Odrzucone",
  "tracking.tagName": "Śledzone",
  "snippets.items": [
    {
      "name": "Podziękowanie",
      "trigger": "dz",
      "body": "Dzień dobry {{to.firstName}},\n\ndziękuję za wiadomość. Zapoznam się z nią i odezwę się przed {{date+2d}}.\n\nPozdrawiam,\n{{me.firstName}}"
    },
    {
      "name": "Umówienie rozmowy",
      "trigger": "call",
      "body": "Dzień dobry {{to.firstName}},\n\nczy w tym tygodniu pasuje Pani/Panu rozmowa trwająca {{ask:Czas trwania|30 min}}? Proszę zaproponować termin, a ją zaplanujemy.\n\nDziękuję,\n{{me.firstName}}"
    },
    {
      "name": "Przypomnienie o odpowiedzi",
      "trigger": "fu",
      "body": "Dzień dobry {{to.firstName}},\n\nwracam do mojej poprzedniej wiadomości. Czy udało się Pani/Panu ją przejrzeć?\n\nPozdrawiam,\n{{me.firstName}}"
    }
  ],
  "aiLabels.labels": [
    {
      "id": "respond",
      "name": "Do odpowiedzi",
      "color": "#ef4444",
      "description": "A person is asking the user a direct question or for a reply, a decision or an action.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "fyi",
      "name": "Informacyjne",
      "color": "#3b82f6",
      "description": "Information from a person or team that the user should know about but does not need to answer.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "meeting",
      "name": "Spotkanie",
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
      "name": "Oferta handlowa",
      "color": "#64748b",
      "description": "Unsolicited sales or recruiting outreach from someone the user does not know.",
      "markRead": false,
      "archive": false
    }
  ],
};
