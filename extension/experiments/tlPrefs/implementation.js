/* global ChromeUtils, Services */
// Privileged part of Thunder Lightning: reads and writes a fixed list of Thunderbird preferences.
//
// WebExtensions can't change Thunderbird's own settings, so this small experiment does it for the
// options page and the configuration packs. It only accepts the preferences listed in ALLOWED
// below (the same list as extension/modules/tbprefs-catalog.js), each with its type; it never
// touches anything else, never reads arbitrary preferences and has no other capability.

"use strict";

var { ExtensionCommon } = ChromeUtils.importESModule("resource://gre/modules/ExtensionCommon.sys.mjs");
var { ExtensionUtils } = ChromeUtils.importESModule("resource://gre/modules/ExtensionUtils.sys.mjs");

/* ALLOWED-BEGIN */
const ALLOWED = {
  "mail.pane_config.dynamic": "int",
  "mail.threadpane.listview": "int",
  "mail.uidensity": "int",
  "mailnews.default_view_flags": "int",
  "mailnews.default_sort_order": "int",
  "mail.operate_on_msgs_in_collapsed_threads": "bool",
  "mailnews.start_page.enabled": "bool",
  "mail.tabs.autoHide": "bool",
  "mailnews.mark_message_read.auto": "bool",
  "mailnews.mark_message_read.delay": "bool",
  "mailnews.mark_message_read.delay.interval": "int",
  "mail.openMessageBehavior": "int",
  "mailnews.display.html_as": "int",
  "mail.inline_attachments": "bool",
  "mail.showCondensedAddresses": "bool",
  "mail.advance_on_spacebar": "bool",
  "mail.close_message_window.on_delete": "bool",
  "mail.identity.default.compose_html": "bool",
  "mail.identity.default.reply_on_top": "int",
  "mail.identity.default.sig_bottom": "bool",
  "mail.default_send_format": "int",
  "mail.compose.default_to_paragraph": "bool",
  "mail.forward_message_mode": "int",
  "mail.warn_on_send_accel_key": "bool",
  "mail.compose.attachment_reminder": "bool",
  "mail.compose.big_attachments.notify": "bool",
  "mail.compose.big_attachments.threshold_kb": "int",
  "mail.compose.add_link_preview": "bool",
  "mail.compose.autosave": "bool",
  "mail.compose.autosaveinterval": "int",
  "mail.spellcheck.inline": "bool",
  "mail.SpellCheckBeforeSend": "bool",
  "mail.collect_email_address_outgoing": "bool",
  "mailnews.sendInBackground": "bool",
  "mail.biff.show_alert": "bool",
  "mail.biff.alert.show_preview": "bool",
  "mail.biff.alert.show_subject": "bool",
  "mail.biff.alert.show_sender": "bool",
  "mail.biff.use_system_alert": "bool",
  "mail.biff.play_sound": "bool",
  "mail.biff.show_badge": "bool",
  "mail.check_all_imap_folders_for_new": "bool",
  "mailnews.message_display.disable_remote_image": "bool",
  "mail.phishing.detection.enabled": "bool",
  "mail.mdn.report.enabled": "bool",
  "mail.receipt.request_return_receipt_on": "bool",
  "mailnews.headers.sendUserAgent": "bool",
  "mail.e2ee.auto_enable": "bool",
  "mail.spam.manualMark": "bool",
  "mail.spam.manualMarkMode": "int",
  "mailnews.ui.junk.manualMarkAsJunkMarksRead": "bool",
  "mail.spam.markAsReadOnSpam": "bool",
  "mail.identity.default.archive_granularity": "int",
  "mail.identity.default.archive_keep_folder_structure": "bool",
  "mail.shell.checkDefaultClient": "bool",
  "mail.minimizeToTray": "bool",
  "mail.chat.enabled": "bool",
  "mail.tabs.loadInBackground": "bool"
};
/* ALLOWED-END */

function check(name) {
  if (!Object.prototype.hasOwnProperty.call(ALLOWED, name)) {
    throw new ExtensionUtils.ExtensionError(`Preference not allowed: ${name}`);
  }
  return ALLOWED[name];
}

function read(branch, name, type) {
  try {
    if (type === "bool") return branch.getBoolPref(name);
    if (type === "int") return branch.getIntPref(name);
    return branch.getStringPref(name);
  } catch {
    return null; // not defined on this branch
  }
}

function describe(name) {
  const type = check(name);
  const exists = Services.prefs.getPrefType(name) !== Services.prefs.PREF_INVALID;
  return {
    name,
    type,
    exists,
    value: exists ? read(Services.prefs, name, type) : null,
    defaultValue: read(Services.prefs.getDefaultBranch(""), name, type),
    hasUserValue: exists && Services.prefs.prefHasUserValue(name),
    locked: exists && Services.prefs.prefIsLocked(name)
  };
}

function write(name, value) {
  const type = check(name);
  if (Services.prefs.prefIsLocked(name)) throw new ExtensionUtils.ExtensionError(`Preference is locked: ${name}`);
  if (type === "bool") {
    if (typeof value !== "boolean") throw new ExtensionUtils.ExtensionError(`Expected a boolean for ${name}`);
    Services.prefs.setBoolPref(name, value);
  } else if (type === "int") {
    if (!Number.isInteger(value)) throw new ExtensionUtils.ExtensionError(`Expected an integer for ${name}`);
    Services.prefs.setIntPref(name, value);
  } else {
    Services.prefs.setStringPref(name, String(value));
  }
}

this.tlPrefs = class extends ExtensionCommon.ExtensionAPI {
  getAPI() {
    return {
      tlPrefs: {
        async get(names) {
          return names.map(describe);
        },
        async set(values) {
          for (const name of Object.keys(values)) check(name); // validate everything before writing anything
          for (const [name, value] of Object.entries(values)) write(name, value);
          return Object.keys(values).map(describe);
        },
        async reset(names) {
          for (const name of names) check(name);
          for (const name of names) if (!Services.prefs.prefIsLocked(name)) Services.prefs.clearUserPref(name);
          return names.map(describe);
        }
      }
    };
  }
};
