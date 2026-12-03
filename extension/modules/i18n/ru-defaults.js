// Russian values for user-visible *data* defaults (folder/tag names, sample snippets…), applied
// once on first install when the UI language is Russian. Keys are settings keys.
export default {
  "snooze.folderName": "Отложенные",
  "snooze.tagName": "Отложено",
  "snooze.returnTagName": "Вернулось",
  "followUp.tagName": "Без ответа",
  "followUp.nudgeText": "Здравствуйте, {{to.firstName}}!\n\nВозвращаюсь к своему письму. Удалось ли вам с ним ознакомиться?\n\nСпасибо,\n{{me.firstName}}",
  "split.cat.important.name": "Важное",
  "split.cat.newsletters.name": "Рассылки",
  "split.cat.notifications.name": "Уведомления",
  "split.cat.receipts.name": "Квитанции",
  "split.cat.calendar.name": "Календарь",
  "screener.tagName": "На проверку",
  "screener.blockedFolderName": "Отклонённые",
  "tracking.tagName": "С отслеживанием",
  "snippets.items": [
    {
      "name": "Спасибо",
      "trigger": "сп",
      "body": "Здравствуйте, {{to.firstName}}!\n\nБольшое спасибо за ваше сообщение. Изучу его и отвечу до {{date+2d}}.\n\nС уважением,\n{{me.firstName}}"
    },
    {
      "name": "Назначить звонок",
      "trigger": "call",
      "body": "Здравствуйте, {{to.firstName}}!\n\nУдобно ли вам созвониться на этой неделе ({{ask:Длительность|30 мин}})? Предложите время, и мы договоримся.\n\nСпасибо,\n{{me.firstName}}"
    },
    {
      "name": "Напоминание",
      "trigger": "fu",
      "body": "Здравствуйте, {{to.firstName}}!\n\nВозвращаюсь к своему предыдущему письму. Получилось ли с ним ознакомиться?\n\nС уважением,\n{{me.firstName}}"
    }
  ],
  "aiLabels.labels": [
    {
      "id": "respond",
      "name": "Требует ответа",
      "color": "#ef4444",
      "description": "A person is asking the user a direct question or for a reply, a decision or an action.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "fyi",
      "name": "К сведению",
      "color": "#3b82f6",
      "description": "Information from a person or team that the user should know about but does not need to answer.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "meeting",
      "name": "Встреча",
      "color": "#8b5cf6",
      "description": "Scheduling: meeting invitations, time proposals, reschedules, calendar updates.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "marketing",
      "name": "Реклама",
      "color": "#f59e0b",
      "description": "Promotions, sales, newsletters and other bulk marketing.",
      "markRead": false,
      "archive": false
    },
    {
      "id": "cold",
      "name": "Холодное предложение",
      "color": "#64748b",
      "description": "Unsolicited sales or recruiting outreach from someone the user does not know.",
      "markRead": false,
      "archive": false
    }
  ],
};
