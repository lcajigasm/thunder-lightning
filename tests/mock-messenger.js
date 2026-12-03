// In-memory fake of the Thunderbird MailExtension APIs used by Thunder Lightning.
// Enough fidelity to run the real background.js end-to-end in Node.

// Thunderbird / Firefox API permission names an add-on may ask for at runtime.
export const KNOWN_PERMISSIONS = new Set(["addressBooks", "accountsRead", "accountsFolders", "messagesRead", "messagesUpdate", "messagesMove",
  "messagesDelete", "messagesTags", "messagesTagsList", "compose", "compose.send", "compose.save", "menus", "storage", "alarms",
  "notifications", "tabs", "nativeMessaging", "sensitiveDataUpload", "messagesImport", "messagesModify"]);
function checkPermissionNames(list) {
  for (const p of list) if (!KNOWN_PERMISSIONS.has(p)) throw new Error(`Type error for parameter permissions (Error processing permissions.0: Value "${p}" must either be a valid permission name)`);
}

export function createMessenger({ uiLanguage = "en" } = {}) {
  const listeners = {};
  const ev = (name) => {
    listeners[name] = [];
    return {
      addListener: (fn) => listeners[name].push(fn),
      removeListener: (fn) => (listeners[name] = listeners[name].filter((x) => x !== fn)),
      hasListener: (fn) => listeners[name].includes(fn)
    };
  };
  const fire = async (name, ...args) => Promise.all(listeners[name].map((fn) => fn(...args)));

  const store = { local: {}, session: {} };
  const grantedPermissions = new Set();
  const contacts = []; // { id, properties: { PrimaryEmail }, photo }
  const storageArea = (area) => ({
    async get(key) {
      if (key == null) return structuredClone(store[area]);
      const keys = Array.isArray(key) ? key : typeof key === "string" ? [key] : Object.keys(key);
      return Object.fromEntries(keys.filter((k) => k in store[area]).map((k) => [k, structuredClone(store[area][k])]));
    },
    async set(obj) {
      const changes = {};
      for (const [k, v] of Object.entries(obj)) { changes[k] = { oldValue: store[area][k], newValue: v }; store[area][k] = structuredClone(v); }
      await fire("storage.onChanged", changes, area);
    },
    async remove(k) { delete store[area][k]; }
  });

  // ---- mail model ----
  let nextMsgId = 1;
  const folders = new Map();
  const mkFolder = (accountId, name, specialUse = [], parent = null) => {
    const id = `${accountId}://${parent ? parent + "/" : ""}${name}`;
    const f = { id, accountId, name, path: "/" + name, specialUse, isRoot: false, subFolders: [] };
    folders.set(id, f);
    return f;
  };
  const root = { id: "acc1://", accountId: "acc1", name: "Root", isRoot: true, specialUse: [], subFolders: [] };
  folders.set(root.id, root);
  const inbox = mkFolder("acc1", "Inbox", ["inbox"]);
  const sent = mkFolder("acc1", "Sent", ["sent"]);
  const drafts = mkFolder("acc1", "Drafts", ["drafts"]);
  const archive = mkFolder("acc1", "Archives", ["archives"]);
  const trash = mkFolder("acc1", "Trash", ["trash"]);
  root.subFolders.push(inbox, sent, drafts, archive, trash);
  const account = { id: "acc1", name: "Trabajo", type: "imap", rootFolder: root, identities: [{ id: "id1", name: "Luis Gómez", email: "luis@me.com", accountId: "acc1" }] };

  const messages = new Map(); // id -> { header, headers, html, text }
  const publicHeader = (m) => structuredClone({ ...m.header, folder: folders.get(m.header.folderId) });

  function addMessage({ folder = inbox, author, subject, headers = {}, html = "", text = "", recipients = ["luis@me.com"], date = new Date(), read = false, headerMessageId }) {
    const id = nextMsgId++;
    const hmid = headerMessageId || `msg${id}@test`;
    const header = { id, headerMessageId: hmid, subject, author, recipients, ccList: [], bccList: [], date, read, flagged: false, junk: false, tags: [], folderId: folder.id, size: 100 };
    messages.set(id, { header, headers: Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), [v]])), html, text });
    return publicHeader(messages.get(id));
  }

  const asList = (arr) => ({ id: null, messages: arr.map(publicHeader) });

  const tags = [{ key: "$label1", tag: "Importante", color: "#ff0000", ordinal: "" }]; // Spanish TB built-in
  const alarms = new Map();
  const notifications = [];
  const windows = [];
  const openedUrls = [];
  const tabs = new Map();
  let nextTab = 100;
  const sentMail = [];
  const menus = new Map();

  function matchQuery(m, q) {
    const h = m.header;
    if (q.headerMessageId && h.headerMessageId !== q.headerMessageId) return false;
    if (q.folderId) { const ids = Array.isArray(q.folderId) ? q.folderId : [q.folderId]; if (!ids.includes(h.folderId)) return false; }
    if (q.fromDate && new Date(h.date) < q.fromDate) return false;
    if (q.toDate && new Date(h.date) > q.toDate) return false;
    if (q.read !== undefined && h.read !== q.read) return false;
    if (q.subject && !h.subject.toLowerCase().includes(q.subject.toLowerCase())) return false;
    if (q.author && !h.author.toLowerCase().includes(q.author.toLowerCase())) return false;
    if (q.fromMe !== undefined) { const me = h.author.includes("luis@me.com"); if (me !== q.fromMe) return false; }
    if (q.tags) { const wanted = Object.keys(q.tags.tags).filter((k) => q.tags.tags[k]); if (q.tags.mode === "any" && !wanted.some((t) => h.tags.includes(t))) return false; }
    return true;
  }

  const messenger = {
    _fire: fire, _store: store, _messages: messages, _folders: folders, _addMessage: addMessage, _inbox: inbox, _drafts: drafts, _sent: sent,
    _alarms: alarms, _notifications: notifications, _windows: windows, _tabs: tabs, _sentMail: sentMail, _menus: menus, _tags: tags, _openedUrls: openedUrls,
    _messageHeader: (id) => publicHeader(messages.get(id)),

    i18n: {
      _uiLanguage: uiLanguage, // override in tests: messenger.i18n._uiLanguage = "es"
      getUILanguage() { return messenger.i18n._uiLanguage; },
      getMessage: () => ""
    },
    runtime: {
      onInstalled: ev("runtime.onInstalled"), onStartup: ev("runtime.onStartup"), onMessage: ev("runtime.onMessage"),
      getURL: (p) => `moz-extension://test/${p}`,
      openOptionsPage: async () => openedUrls.push("options"),
      sendNativeMessage: async (host, msg) => ({ ok: true, text: `apple:${msg.action}` }),
      async sendMessage(msg) {
        for (const fn of listeners["runtime.onMessage"]) { const r = fn(msg, {}); if (r !== undefined) return r; }
      }
    },
    storage: { local: storageArea("local"), session: storageArea("session"), onChanged: ev("storage.onChanged") },
    alarms: {
      onAlarm: ev("alarms.onAlarm"),
      async create(name, info) { alarms.set(name, { name, scheduledTime: info.when || Date.now() + (info.delayInMinutes || 0) * 60000, periodInMinutes: info.periodInMinutes }); },
      async get(name) { return alarms.get(name); },
      async clear(name) { return alarms.delete(name); },
      async getAll() { return [...alarms.values()]; }
    },
    notifications: {
      onClicked: ev("notifications.onClicked"),
      async create(id, opts) { notifications.push({ id, ...opts }); return id || "n"; },
      async clear(id) { messenger._clearedNotifications.push(id); return true; }
    },
    menus: {
      onClicked: ev("menus.onClicked"),
      async removeAll() { menus.clear(); },
      create(props) { if (menus.has(props.id)) throw new Error("dup id " + props.id); menus.set(props.id, props); return props.id; }
    },
    commands: {
      onCommand: ev("commands.onCommand"),
      async getAll() { return [{ name: "_execute_action", shortcut: "Ctrl+Shift+L", description: "Paleta" }]; },
      async update() {}, async reset() {}
    },
    accounts: {
      async list() { return [structuredClone(account)]; },
      async get(id) { return id === "acc1" ? structuredClone(account) : null; }
    },
    identities: { async get(id) { return account.identities.find((i) => i.id === id); } },
    folders: {
      async get(id) { if (!folders.has(id)) throw new Error("no folder"); return structuredClone(folders.get(id)); },
      async getSubFolders(id) { return structuredClone(folders.get(id).subFolders); },
      async create(parentId, name) { const f = mkFolder("acc1", name); folders.get(parentId).subFolders.push(f); return structuredClone(f); },
      async getUnifiedFolder() { return null; }
    },
    messages: {
      onNewMailReceived: ev("messages.onNewMailReceived"),
      async get(id) { return publicHeader(messages.get(id)); },
      async query(q = {}) { return asList([...messages.values()].filter((m) => matchQuery(m, q))); },
      async continueList() { return { id: null, messages: [] }; },
      async getHeaders(id) { return structuredClone(messages.get(id).headers); },
      async getFull(id) { const m = messages.get(id); return { headers: m.headers, contentType: "text/html", body: m.html, parts: [] }; },
      async listInlineTextParts(id) {
        const m = messages.get(id);
        return [m.html && { contentType: "text/html", content: m.html }, m.text && { contentType: "text/plain", content: m.text }].filter(Boolean);
      },
      async update(id, props) { Object.assign(messages.get(id).header, props); },
      async move(ids, folderId) {
        for (const id of ids) {
          const m = messages.get(id);
          messages.delete(id);
          const nid = nextMsgId++;
          m.header = { ...m.header, id: nid, folderId };
          messages.set(nid, m);
        }
      },
      async archive(ids) { return messenger.messages.move(ids, archive.id); },
      async delete(ids) { return messenger.messages.move(ids, trash.id); },
      tags: {
        async list() { return structuredClone(tags); },
        async create(key, tag, color) {
          if (tags.some((t) => t.key === key || t.tag.toLowerCase() === tag.toLowerCase())) throw new Error("Tag already exists");
          tags.push({ key, tag, color, ordinal: "" });
        },
        async update(key, p) { Object.assign(tags.find((t) => t.key === key), p); }
      }
    },
    compose: {
      onBeforeSend: ev("compose.onBeforeSend"), onAfterSend: ev("compose.onAfterSend"),
      async beginNew(messageId, details = {}) {
        const id = nextTab++;
        let base = { to: [], cc: [], bcc: [], subject: "", body: "<html><body><p><br></p></body></html>", isPlainText: false, identityId: "id1", customHeaders: [] };
        if (messageId) { const m = messages.get(messageId); base = { ...base, ...m.composeDetails, draftOf: messageId }; }
        tabs.set(id, { id, type: "messageCompose", details: { ...base, ...details } });
        return { id, type: "messageCompose" };
      },
      async beginReply(messageId) {
        const m = messages.get(messageId);
        const tab = await messenger.compose.beginNew(undefined, { to: [m.header.author], subject: "Re: " + m.header.subject, body: '<html><body><p><br></p><blockquote type="cite">old</blockquote></body></html>' });
        return tab;
      },
      async beginForward(messageId) { return messenger.compose.beginReply(messageId); },
      async getComposeDetails(tabId) { return structuredClone(tabs.get(tabId).details); },
      async setComposeDetails(tabId, d) { Object.assign(tabs.get(tabId).details, d); },
      async saveMessage(tabId) {
        const d = tabs.get(tabId).details;
        const header = addMessage({ folder: drafts, author: "Luis Gómez <luis@me.com>", subject: d.subject, recipients: d.to, read: true });
        messages.get(header.id).composeDetails = structuredClone(d);
        return { mode: "draft", messages: [header] };
      },
      async sendMessage(tabId, { mode } = {}) {
        const tab = { id: tabId, type: "messageCompose" };
        const d = tabs.get(tabId).details;
        for (const fn of listeners["compose.onBeforeSend"]) {
          const r = await fn(tab, structuredClone(d));
          if (r?.cancel) throw new Error("Sending aborted by onBeforeSend");
        }
        const hmid = `sent${nextMsgId}@test`;
        addMessage({ folder: sent, author: "Luis Gómez <luis@me.com>", subject: d.subject, recipients: d.to, headerMessageId: hmid, read: true });
        if (d.draftOf && messages.has(d.draftOf)) messages.delete(d.draftOf);
        sentMail.push({ ...structuredClone(d), headerMessageId: hmid, mode });
        await fire("compose.onAfterSend", tab, { mode: mode || "sendNow", headerMessageId: hmid, details: structuredClone(d), messages: [] });
        tabs.delete(tabId);
        return { mode, headerMessageId: hmid, messages: [] };
      }
    },
    tabs: {
      async remove(id) { tabs.delete(id); },
      async create({ url }) { openedUrls.push(url); return { id: nextTab++ }; },
      async query() { return [{ id: 1, active: true }]; }
    },
    windows: {
      onRemoved: ev("windows.onRemoved"),
      async create(opts) { const w = { id: windows.length + 1, ...opts }; windows.push(w); return w; },
      async remove() {},
      async update(id, props) { return { id, ...props }; },
      async openDefaultBrowser(url) { openedUrls.push(url); }
    },
    mailTabs: {
      async query() { return [{ tabId: 1, id: 1, displayedFolder: inbox }]; },
      async get() { return { tabId: 1, displayedFolder: inbox }; },
      async update() {},
      async getSelectedMessages() { return asList([...messages.values()].filter((m) => m.header.folderId === inbox.id).slice(0, 1)); },
      async setQuickFilter(tabId, props) { messenger._lastQuickFilter = props; }
    },
    messageDisplay: {
      onMessagesDisplayed: ev("messageDisplay.onMessagesDisplayed"),
      async getDisplayedMessages() { return asList([]); },
      async open(props) { messenger._openedMessages.push(props); return { id: 900 }; }
    },
    messageDisplayAction: {
      _badges: {},
      async setBadgeText({ tabId, text }) { messenger.messageDisplayAction._badges[tabId] = text; },
      async setBadgeBackgroundColor() {}, async setTitle() {}
    },
    // Host permissions are always granted; API permissions (addressBooks…) start off.
    // Like Thunderbird, an unknown permission name throws synchronously (schema validation).
    permissions: {
      onAdded: ev("permissions.onAdded"),
      onRemoved: ev("permissions.onRemoved"),
      contains({ permissions = [] } = {}) { checkPermissionNames(permissions); return Promise.resolve(permissions.every((p) => grantedPermissions.has(p))); },
      request({ permissions = [] } = {}) { checkPermissionNames(permissions); return Promise.resolve((permissions.forEach((p) => grantedPermissions.add(p)), fire("permissions.onAdded", { permissions }).then(() => true))); },
      remove({ permissions = [] } = {}) { checkPermissionNames(permissions); return Promise.resolve((permissions.forEach((p) => grantedPermissions.delete(p)), fire("permissions.onRemoved", { permissions }).then(() => true))); }
    },
    addressBooks: {
      contacts: {
        async query({ searchString }) { messenger._contactQueries++; return contacts.filter((c) => c.properties.PrimaryEmail === searchString); },
        async getPhoto(id) { return contacts.find((c) => c.id === id)?.photo || null; }
      }
    },
    // The tlPrefs experiment (extension/experiments/tlPrefs) over an in-memory pref store.
    tlPrefs: {
      async get(names) { return names.map(describePref); },
      async set(values) {
        for (const n of Object.keys(values)) checkPref(n);
        for (const [n, v] of Object.entries(values)) {
          if (prefs.locked.has(n)) throw new Error(`Preference is locked: ${n}`);
          if (typeof v !== (PREF_TYPES[n] === "bool" ? "boolean" : PREF_TYPES[n] === "int" ? "number" : "string")) throw new Error(`Wrong type for ${n}`);
          prefs.user.set(n, v);
        }
        return Object.keys(values).map(describePref);
      },
      async reset(names) { for (const n of names) checkPref(n); for (const n of names) if (!prefs.locked.has(n)) prefs.user.delete(n); return names.map(describePref); }
    }
  };
  messenger._prefs = prefs;
  messenger._contacts = contacts;
  messenger._contactQueries = 0;
  messenger._openedMessages = [];
  messenger._clearedNotifications = [];
  return messenger;
}

// Thunderbird 128 defaults for the prefs in extension/modules/tbprefs-catalog.js.
export const TB_PREF_DEFAULTS = {
  "mail.pane_config.dynamic": 0, "mail.threadpane.listview": 0, "mail.uidensity": 1, "mailnews.default_view_flags": 1,
  "mailnews.default_sort_order": 2, "mail.operate_on_msgs_in_collapsed_threads": true, "mailnews.start_page.enabled": true,
  "mail.tabs.autoHide": false, "mailnews.mark_message_read.auto": true, "mailnews.mark_message_read.delay": false,
  "mailnews.mark_message_read.delay.interval": 5, "mail.openMessageBehavior": 2, "mailnews.display.html_as": 0,
  "mail.inline_attachments": true, "mail.showCondensedAddresses": true, "mail.advance_on_spacebar": true,
  "mail.close_message_window.on_delete": false, "mail.identity.default.compose_html": true,
  "mail.identity.default.reply_on_top": 0, "mail.identity.default.sig_bottom": true, "mail.default_send_format": 0,
  "mail.compose.default_to_paragraph": true, "mail.forward_message_mode": 2, "mail.warn_on_send_accel_key": true,
  "mail.compose.attachment_reminder": true, "mail.compose.big_attachments.notify": true,
  "mail.compose.big_attachments.threshold_kb": 5120, "mail.compose.add_link_preview": false, "mail.compose.autosave": true,
  "mail.compose.autosaveinterval": 5, "mail.spellcheck.inline": true, "mail.SpellCheckBeforeSend": false,
  "mail.collect_email_address_outgoing": true, "mailnews.sendInBackground": false, "mail.biff.show_alert": true,
  "mail.biff.alert.show_preview": true, "mail.biff.alert.show_subject": true, "mail.biff.alert.show_sender": true,
  "mail.biff.use_system_alert": false, "mail.biff.play_sound": true, "mail.biff.show_badge": true,
  "mail.check_all_imap_folders_for_new": false, "mailnews.message_display.disable_remote_image": true,
  "mail.phishing.detection.enabled": true, "mail.mdn.report.enabled": true, "mail.receipt.request_return_receipt_on": false,
  "mailnews.headers.sendUserAgent": true, "mail.e2ee.auto_enable": false, "mail.spam.manualMark": false,
  "mail.spam.manualMarkMode": 0, "mailnews.ui.junk.manualMarkAsJunkMarksRead": true, "mail.spam.markAsReadOnSpam": false,
  "mail.identity.default.archive_granularity": 1, "mail.identity.default.archive_keep_folder_structure": false,
  "mail.shell.checkDefaultClient": true, "mail.minimizeToTray": false, "mail.chat.enabled": true, "mail.tabs.loadInBackground": true
};
const PREF_TYPES = Object.fromEntries(Object.entries(TB_PREF_DEFAULTS).map(([k, v]) => [k, typeof v === "boolean" ? "bool" : "int"]));
const prefs = { user: new Map(), locked: new Set() };
function checkPref(n) { if (!(n in PREF_TYPES)) throw new Error(`Preference not allowed: ${n}`); }
function describePref(n) {
  checkPref(n);
  const hasUserValue = prefs.user.has(n);
  return { name: n, type: PREF_TYPES[n], exists: true, value: hasUserValue ? prefs.user.get(n) : TB_PREF_DEFAULTS[n], defaultValue: TB_PREF_DEFAULTS[n], hasUserValue, locked: prefs.locked.has(n) };
}
