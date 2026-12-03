// Simplified Chinese values for user-visible *data* defaults (folder/tag names, sample snippets…),
// applied once on first install when the UI language is Chinese. Keys are settings keys.
export default {
  "snooze.folderName": "已推迟",
  "snooze.tagName": "已推迟",
  "snooze.returnTagName": "已回来",
  "followUp.tagName": "未回复",
  "followUp.nudgeText": "{{to.firstName}}，您好：\n\n我想跟进一下这封邮件。不知您是否有时间查看？\n\n谢谢！\n{{me.firstName}}",
  "split.cat.important.name": "重要",
  "split.cat.newsletters.name": "新闻通讯",
  "split.cat.notifications.name": "通知",
  "split.cat.receipts.name": "收据",
  "split.cat.calendar.name": "日历",
  "screener.tagName": "待筛选",
  "screener.blockedFolderName": "已筛除",
  "tracking.tagName": "含跟踪",
  "snippets.items": [
    {
      "name": "感谢",
      "trigger": "ty",
      "body": "{{to.firstName}}，您好：\n\n非常感谢您的来信。我会尽快查看，并在 {{date+2d}} 前回复您。\n\n祝好，\n{{me.firstName}}"
    },
    {
      "name": "安排通话",
      "trigger": "call",
      "body": "{{to.firstName}}，您好：\n\n本周方便通话 {{ask:时长|30 分钟}} 吗？请告诉我您方便的时间，我们来安排。\n\n谢谢！\n{{me.firstName}}"
    },
    {
      "name": "跟进",
      "trigger": "fu",
      "body": "{{to.firstName}}，您好：\n\n我想跟进之前的邮件。不知您是否已经查看？\n\n祝好，\n{{me.firstName}}"
    }
  ],
};
