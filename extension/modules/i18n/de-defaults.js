// German values for user-visible *data* defaults (folder/tag names, sample snippets…), applied
// once on first install when the UI language is German. Keys are settings keys.
export default {
  "snooze.folderName": "Zurückgestellt",
  "snooze.tagName": "Zurückgestellt",
  "snooze.returnTagName": "Zurück",
  "followUp.tagName": "Keine Antwort",
  "followUp.nudgeText": "Guten Tag {{to.firstName}},\n\nich möchte noch einmal auf meine Nachricht zurückkommen. Hatten Sie schon Gelegenheit, sie anzusehen?\n\nVielen Dank\n{{me.firstName}}",
  "split.cat.important.name": "Wichtig",
  "split.cat.newsletters.name": "Newsletter",
  "split.cat.notifications.name": "Benachrichtigungen",
  "split.cat.receipts.name": "Belege",
  "split.cat.calendar.name": "Kalender",
  "screener.tagName": "Zu prüfen",
  "screener.blockedFolderName": "Aussortiert",
  "tracking.tagName": "Mit Tracking",
  "snippets.items": [
    {
      "name": "Danke",
      "trigger": "dk",
      "body": "Guten Tag {{to.firstName}},\n\nvielen Dank für Ihre Nachricht. Ich sehe sie mir an und melde mich bis zum {{date+2d}} bei Ihnen.\n\nFreundliche Grüße\n{{me.firstName}}"
    },
    {
      "name": "Telefonat vereinbaren",
      "trigger": "call",
      "body": "Guten Tag {{to.firstName}},\n\npasst Ihnen diese Woche ein Telefonat von {{ask:Dauer|30 Min.}}? Schlagen Sie gern einen Termin vor, dann plane ich es ein.\n\nVielen Dank\n{{me.firstName}}"
    },
    {
      "name": "Nachfassen",
      "trigger": "fu",
      "body": "Guten Tag {{to.firstName}},\n\nich möchte noch einmal auf meine vorherige Nachricht zurückkommen. Konnten Sie sie sich ansehen?\n\nFreundliche Grüße\n{{me.firstName}}"
    }
  ],
  "aiLabels.labels": [
    {
      "id": "respond",
      "name": "Zu beantworten",
      "color": "#ef4444",
      "description": "A person is asking the user a direct question or for a reply, a decision or an action.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "fyi",
      "name": "Zur Info",
      "color": "#3b82f6",
      "description": "Information from a person or team that the user should know about but does not need to answer.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "meeting",
      "name": "Termin",
      "color": "#8b5cf6",
      "description": "Scheduling: meeting invitations, time proposals, reschedules, calendar updates.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "marketing",
      "name": "Werbung",
      "color": "#f59e0b",
      "description": "Promotions, sales, newsletters and other bulk marketing.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "cold",
      "name": "Kaltakquise",
      "color": "#64748b",
      "description": "Unsolicited sales or recruiting outreach from someone the user does not know.",
      "markRead": false,
      "archive": false
    }
  ],
};
