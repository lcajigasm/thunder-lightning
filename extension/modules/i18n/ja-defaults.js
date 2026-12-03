// Japanese values for user-visible *data* defaults (folder/tag names, sample snippets…), applied
// once on first install when the UI language is Japanese. Keys are settings keys.
export default {
  "snooze.folderName": "スヌーズ中",
  "snooze.tagName": "スヌーズ",
  "snooze.returnTagName": "戻ってきました",
  "followUp.tagName": "返信なし",
  "followUp.nudgeText": "{{to.firstName}} さん\n\nお世話になっております。先日のメッセージの件でご連絡いたしました。ご確認いただけましたでしょうか。\n\nよろしくお願いいたします。\n{{me.firstName}}",
  "split.cat.important.name": "重要",
  "split.cat.newsletters.name": "ニュースレター",
  "split.cat.notifications.name": "通知",
  "split.cat.receipts.name": "領収書",
  "split.cat.calendar.name": "カレンダー",
  "screener.tagName": "要スクリーニング",
  "screener.blockedFolderName": "除外済み",
  "tracking.tagName": "トラッキングあり",
  "snippets.items": [
    {
      "name": "お礼",
      "trigger": "ty",
      "body": "{{to.firstName}} さん\n\nメッセージをありがとうございます。内容を確認し、{{date+2d}}までにご連絡いたします。\n\nよろしくお願いいたします。\n{{me.firstName}}"
    },
    {
      "name": "通話の調整",
      "trigger": "call",
      "body": "{{to.firstName}} さん\n\n今週、{{ask:所要時間|30 分}}ほどお電話の時間をいただけませんでしょうか。ご都合のよい時間帯をお知らせください。調整いたします。\n\nよろしくお願いいたします。\n{{me.firstName}}"
    },
    {
      "name": "フォローアップ",
      "trigger": "fu",
      "body": "{{to.firstName}} さん\n\n先日のメッセージの件でご連絡いたしました。ご確認いただけましたでしょうか。\n\nよろしくお願いいたします。\n{{me.firstName}}"
    }
  ],
};
