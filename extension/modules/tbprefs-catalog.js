// Curated catalog of Thunderbird's own preferences (about:config) that Thunder Lightning exposes.
// The options page renders these in the "Thunderbird settings" section and packs may change them.
//
// Every pref listed here must also be in the allowlist of the privileged experiment
// (extension/experiments/tlPrefs/implementation.js): the experiment refuses anything else.
// tests/unit.test.js checks that both lists match.
//
// type: the preference type in Thunderbird (bool | int | string).
// control: bool | select | number. Select options are [value, label] with the stored value.

export const TB_PREF_GROUPS = [
  {
    id: "layout",
    title: "Layout and message list",
    prefs: [
      { name: "mail.pane_config.dynamic", type: "int", control: "select", label: "Mail layout", options: [[0, "Classic (message below the list)"], [1, "Wide (list on top, full width)"], [2, "Vertical (three columns)"]] },
      { name: "mail.threadpane.listview", type: "int", control: "select", label: "Message list style", options: [[0, "Cards"], [1, "Table"]] },
      { name: "mail.uidensity", type: "int", control: "select", label: "Density", options: [[0, "Compact"], [1, "Normal"], [2, "Touch"]] },
      { name: "mailnews.default_view_flags", type: "int", control: "select", label: "New folders show messages", options: [[0, "One by one"], [1, "Grouped in conversations (threads)"]] },
      { name: "mailnews.default_sort_order", type: "int", control: "select", label: "Default sort order", options: [[2, "Newest first"], [1, "Oldest first"]] },
      { name: "mail.operate_on_msgs_in_collapsed_threads", type: "bool", control: "bool", label: "Actions on a collapsed thread apply to the whole conversation" },
      { name: "mailnews.start_page.enabled", type: "bool", control: "bool", label: "Show the start page in the message pane" },
      { name: "mail.tabs.autoHide", type: "bool", control: "bool", label: "Hide the tab bar when only one tab is open" }
    ]
  },
  {
    id: "reading",
    title: "Reading",
    prefs: [
      { name: "mailnews.mark_message_read.auto", type: "bool", control: "bool", label: "Mark messages as read automatically" },
      { name: "mailnews.mark_message_read.delay", type: "bool", control: "bool", label: "Wait before marking as read", enabledBy: "mailnews.mark_message_read.auto" },
      { name: "mailnews.mark_message_read.delay.interval", type: "int", control: "number", min: 0, max: 60, label: "Seconds to wait", enabledBy: "mailnews.mark_message_read.delay" },
      { name: "mail.openMessageBehavior", type: "int", control: "select", label: "Open messages (double-click) in", options: [[2, "A new tab"], [0, "A new window"], [1, "The existing message window"]] },
      { name: "mailnews.display.html_as", type: "int", control: "select", label: "Show message body as", options: [[0, "Original HTML"], [1, "Simple HTML"], [2, "Plain text"]] },
      { name: "mail.inline_attachments", type: "bool", control: "bool", label: "Show attachments inline" },
      { name: "mail.showCondensedAddresses", type: "bool", control: "bool", label: "Show only the display name for people in my address book" },
      { name: "mail.advance_on_spacebar", type: "bool", control: "bool", label: "Space bar jumps to the next unread message at the end of a message" },
      { name: "mail.close_message_window.on_delete", type: "bool", control: "bool", label: "Close the message window or tab after deleting" }
    ]
  },
  {
    id: "compose",
    title: "Composing",
    prefs: [
      { name: "mail.identity.default.compose_html", type: "bool", control: "bool", label: "Write messages in HTML (rich text)", help: "Applies to identities that haven't overridden it in Account Settings." },
      { name: "mail.identity.default.reply_on_top", type: "int", control: "select", label: "When replying, start", options: [[1, "Above the quote"], [0, "Below the quote"]], help: "Applies to identities that haven't overridden it in Account Settings." },
      { name: "mail.identity.default.sig_bottom", type: "bool", control: "bool", label: "Put the signature below the quote" },
      { name: "mail.default_send_format", type: "int", control: "select", label: "Send format", options: [[0, "Automatic"], [1, "Plain text only"], [2, "HTML only"], [3, "Both HTML and plain text"]] },
      { name: "mail.compose.default_to_paragraph", type: "bool", control: "bool", label: "Use paragraphs instead of line breaks when pressing Enter" },
      { name: "mail.forward_message_mode", type: "int", control: "select", label: "Forward messages", options: [[2, "Inline"], [0, "As an attachment"]] },
      { name: "mail.warn_on_send_accel_key", type: "bool", control: "bool", label: "Confirm before sending with the keyboard shortcut (Ctrl/⌘+Enter)" },
      { name: "mail.compose.attachment_reminder", type: "bool", control: "bool", label: "Remind me when I mention an attachment but there isn't one" },
      { name: "mail.compose.big_attachments.notify", type: "bool", control: "bool", label: "Suggest a link service for large attachments" },
      { name: "mail.compose.big_attachments.threshold_kb", type: "int", control: "number", min: 1024, max: 1048576, label: "Large attachment threshold (KB)", enabledBy: "mail.compose.big_attachments.notify" },
      { name: "mail.compose.add_link_preview", type: "bool", control: "bool", label: "Add a preview card when pasting links" },
      { name: "mail.compose.autosave", type: "bool", control: "bool", label: "Save drafts automatically" },
      { name: "mail.compose.autosaveinterval", type: "int", control: "number", min: 1, max: 60, label: "Minutes between draft saves", enabledBy: "mail.compose.autosave" },
      { name: "mail.spellcheck.inline", type: "bool", control: "bool", label: "Check spelling as I type" },
      { name: "mail.SpellCheckBeforeSend", type: "bool", control: "bool", label: "Check spelling before sending" },
      { name: "mail.collect_email_address_outgoing", type: "bool", control: "bool", label: "Add the people I write to to my address book" },
      { name: "mailnews.sendInBackground", type: "bool", control: "bool", label: "Send in the background (don't block the compose window)" }
    ]
  },
  {
    id: "notifications",
    title: "New mail alerts",
    prefs: [
      { name: "mail.biff.show_alert", type: "bool", control: "bool", label: "Show an alert for new mail" },
      { name: "mail.biff.alert.show_preview", type: "bool", control: "bool", label: "  · Include a preview of the text", enabledBy: "mail.biff.show_alert" },
      { name: "mail.biff.alert.show_subject", type: "bool", control: "bool", label: "  · Include the subject", enabledBy: "mail.biff.show_alert" },
      { name: "mail.biff.alert.show_sender", type: "bool", control: "bool", label: "  · Include the sender", enabledBy: "mail.biff.show_alert" },
      { name: "mail.biff.use_system_alert", type: "bool", control: "bool", label: "Use the operating system's notifications", enabledBy: "mail.biff.show_alert" },
      { name: "mail.biff.play_sound", type: "bool", control: "bool", label: "Play a sound" },
      { name: "mail.biff.show_badge", type: "bool", control: "bool", label: "Show the unread count on the app icon" },
      { name: "mail.check_all_imap_folders_for_new", type: "bool", control: "bool", label: "Check every IMAP folder for new mail (not just the inbox)" }
    ]
  },
  {
    id: "privacy",
    title: "Privacy and security",
    prefs: [
      { name: "mailnews.message_display.disable_remote_image", type: "bool", control: "bool", label: "Block remote content (images and tracking pixels) in messages" },
      { name: "mail.phishing.detection.enabled", type: "bool", control: "bool", label: "Warn me about suspected scam messages" },
      { name: "mail.mdn.report.enabled", type: "bool", control: "bool", label: "Allow sending read receipts" },
      { name: "mail.receipt.request_return_receipt_on", type: "bool", control: "bool", label: "Ask for a read receipt on every message I send" },
      { name: "mailnews.headers.sendUserAgent", type: "bool", control: "bool", label: "Reveal the Thunderbird version in outgoing messages (User-Agent)" },
      { name: "mail.e2ee.auto_enable", type: "bool", control: "bool", label: "Turn on encryption automatically when every recipient has a key" }
    ]
  },
  {
    id: "junk",
    title: "Junk mail",
    prefs: [
      { name: "mail.spam.manualMark", type: "bool", control: "bool", label: "When I mark a message as junk, move or delete it" },
      { name: "mail.spam.manualMarkMode", type: "int", control: "select", label: "  · What to do with it", options: [[0, "Move it to the Junk folder"], [1, "Delete it"]], enabledBy: "mail.spam.manualMark" },
      { name: "mailnews.ui.junk.manualMarkAsJunkMarksRead", type: "bool", control: "bool", label: "Mark as read when I mark a message as junk" },
      { name: "mail.spam.markAsReadOnSpam", type: "bool", control: "bool", label: "Mark messages detected as junk as read" }
    ]
  },
  {
    id: "archive",
    title: "Archiving",
    prefs: [
      { name: "mail.identity.default.archive_granularity", type: "int", control: "select", label: "Archive into", options: [[0, "A single folder"], [1, "Yearly folders"], [2, "Monthly folders"]], help: "Applies to identities that haven't overridden it in Account Settings." },
      { name: "mail.identity.default.archive_keep_folder_structure", type: "bool", control: "bool", label: "Keep the original folder structure inside the archive" }
    ]
  },
  {
    id: "general",
    title: "Startup and system",
    prefs: [
      { name: "mail.shell.checkDefaultClient", type: "bool", control: "bool", label: "Check whether Thunderbird is the default mail client on startup" },
      { name: "mail.minimizeToTray", type: "bool", control: "bool", label: "Minimize to the system tray (Windows)" },
      { name: "mail.chat.enabled", type: "bool", control: "bool", label: "Enable the chat space" },
      { name: "mail.tabs.loadInBackground", type: "bool", control: "bool", label: "Open new tabs in the background" }
    ]
  }
];

export function flattenTbPrefs(groups = TB_PREF_GROUPS) {
  return groups.flatMap((g) => g.prefs.map((p) => ({ ...p, group: g.id })));
}

export const TB_PREFS = Object.freeze(Object.fromEntries(flattenTbPrefs().map((p) => [p.name, p])));

/** Coerce a value to the pref's type and allowed range. Returns undefined when it can't be used. */
export function coerceTbPref(name, value) {
  const p = TB_PREFS[name];
  if (!p || value === undefined || value === null) return undefined;
  if (p.type === "bool") return typeof value === "boolean" ? value : value === "true" ? true : value === "false" ? false : undefined;
  if (p.type === "int") {
    const n = Number(value);
    if (!Number.isInteger(n)) return undefined;
    if (p.options && !p.options.some(([v]) => v === n)) return undefined;
    if (p.min !== undefined && n < p.min) return p.min;
    if (p.max !== undefined && n > p.max) return p.max;
    return n;
  }
  return String(value);
}
