// Options page sections for configuration packs and Thunderbird's own settings.
import { send, h, toast, fmt } from "../common.js";
import { t } from "../../modules/i18n.js";

/** Translate a label, keeping the "  · " sub-item prefix outside the dictionary key. */
export function tLabel(label) {
  const m = /^(\s*·\s*)(.*)$/s.exec(label);
  return m ? m[1] + t(m[2]) : t(label);
}

function fmtValue(v, options) {
  if (v === null || v === undefined) return "—";
  if (typeof v === "boolean") return v ? t("On") : t("Off");
  const opt = options?.find(([o]) => String(o) === String(v));
  if (opt) return t(opt[1]);
  return String(v);
}

// ------------------------------------------------------------------ packs
export async function packsSection({ onApplied, flash }) {
  const { packs, undo, last, tbAvailable } = await send("packs:list");
  const byId = Object.fromEntries(packs.map((p) => [p.id, p]));

  const undoBar = undo
    ? h("div", { class: "pack-undo" },
      h("span", {}, t("Last pack applied: {name} ({when}).", { name: t(byId[undo.packId]?.name || undo.packId), when: fmt(undo.at) })),
      h("button", { onclick: async () => {
        const r = await send("packs:undo");
        toast(t("Previous settings restored: {n}", { n: r.restored }));
        flash(); await onApplied();
      } }, t("Undo")))
    : null;

  const cards = packs.map((p) => {
    const details = h("div", { class: "pack-preview hidden" });
    const previewBtn = h("button", { onclick: async () => {
      if (!details.classList.contains("hidden")) { details.classList.add("hidden"); previewBtn.textContent = t("Preview changes"); return; }
      const { changes } = await send("packs:preview", { id: p.id });
      details.replaceChildren(changes.length
        ? h("table", {},
          h("thead", {}, h("tr", {}, h("th", {}, t("Setting")), h("th", {}, t("Now")), h("th", {}, t("With this pack")))),
          h("tbody", {}, ...changes.map((c) => h("tr", { class: c.locked ? "locked" : "" },
            h("td", {}, h("span", { class: `pack-kind ${c.kind}` }, c.kind === "tb" ? "Thunderbird" : "⚡"), " ", tLabel(c.label).replace(/^\s*·\s*/, ""), c.locked ? ` (${t("locked")})` : ""),
            h("td", {}, fmtValue(c.from, c.options)),
            h("td", {}, h("strong", {}, fmtValue(c.to, c.options)))))))
        : h("p", { class: "muted" }, t("Your settings already match this pack.")));
      details.classList.remove("hidden");
      previewBtn.textContent = t("Hide changes");
    } }, t("Preview changes"));

    const applyBtn = h("button", { class: "primary", onclick: async () => {
      if (!confirm(t("Apply the \"{name}\" pack? You can undo it afterwards.", { name: t(p.name) }))) return;
      applyBtn.disabled = true;
      try {
        const r = await send("packs:apply", { id: p.id });
        toast(r.tbSkipped
          ? t("Pack applied to Thunder Lightning only: Thunderbird settings aren't available here.")
          : t("Pack applied: {tb} Thunderbird settings and {addon} Thunder Lightning settings.", { tb: r.tbChanged, addon: r.addonChanged }));
        flash(); await onApplied();
      } catch (e) { toast(e.message || String(e), "error"); applyBtn.disabled = false; }
    } }, t("Apply"));

    return h("div", { class: `card pack${last?.packId === p.id ? " current" : ""}`, "data-pack": p.id },
      h("div", { class: "pack-head" }, h("span", { class: "pack-icon" }, p.icon), h("div", {},
        h("strong", {}, t(p.name)),
        h("div", { class: "muted small" }, t("Inspired by {apps}", { apps: p.inspiredBy })))),
      h("p", {}, t(p.description)),
      h("div", { class: "muted small" }, t("{tb} Thunderbird settings · {addon} Thunder Lightning settings", { tb: tbAvailable ? p.tbCount : 0, addon: p.addonCount })),
      h("div", { class: "row" }, previewBtn, applyBtn),
      details);
  });

  return h("section", { class: "sec", id: "sec-packs" },
    h("header", {}, h("div", {}, h("h2", {}, t("Packs")),
      h("p", {}, t("Make Thunderbird work like another mail client in one click. A pack changes Thunderbird's own settings and Thunder Lightning's, and you can undo it.")))),
    tbAvailable ? null : h("p", { class: "warn-box" }, t("Thunderbird settings can't be changed from here, so packs only change Thunder Lightning's settings.")),
    undoBar,
    h("div", { class: "packs" }, ...cards),
    h("p", { class: "muted small" }, t("Packs are inspired by how those apps work; they aren't affiliated with them. Some changes only affect folders you open afterwards, or take effect after restarting Thunderbird.")));
}

// ------------------------------------------------------------------ Thunderbird settings
export async function thunderbirdSection({ flash }) {
  const { groups, available } = await send("tbprefs:catalog");
  const header = h("header", {}, h("div", {}, h("h2", {}, t("Thunderbird settings")),
    h("p", {}, t("Thunderbird's own options, gathered in one place. Changes are applied to Thunderbird straight away."))));
  if (!available) {
    return h("section", { class: "sec", id: "sec-thunderbird" }, header,
      h("p", { class: "warn-box" }, t("Thunderbird settings can't be changed from here.")));
  }

  const current = await send("tbprefs:get", { names: groups.flatMap((g) => g.prefs.map((p) => p.name)) });
  const rows = new Map(); // name -> { pref, row, inputs, set }

  const isEnabled = (pref) => {
    let key = pref.enabledBy;
    const seen = new Set();
    while (key && !seen.has(key)) {
      seen.add(key);
      if (!current[key]?.value) return false;
      key = rows.get(key)?.pref.enabledBy;
    }
    return true;
  };
  const refresh = () => {
    for (const { pref, row } of rows.values()) {
      const on = isEnabled(pref) && !current[pref.name]?.locked;
      row.classList.toggle("disabled", !on);
      for (const x of row.querySelectorAll("input,select")) x.disabled = !on;
    }
  };

  async function save(name, value) {
    try {
      Object.assign(current, await send("tbprefs:set", { values: { [name]: value } }));
      rows.get(name)?.update();
      refresh(); flash();
    } catch (e) { toast(e.message || String(e), "error"); }
  }

  function row(pref) {
    const info = current[pref.name] || {};
    let el, wrap;
    if (pref.control === "bool") {
      el = h("input", { type: "checkbox", checked: Boolean(info.value), onchange: () => save(pref.name, el.checked) });
      wrap = h("label", { class: "switch" }, el, h("span"));
    } else if (pref.control === "select") {
      el = h("select", { onchange: () => save(pref.name, Number(el.value)) },
        ...pref.options.map(([v, label]) => h("option", { value: v, selected: info.value === v }, t(label))));
      wrap = el;
    } else {
      el = h("input", { type: "number", value: info.value ?? "", min: pref.min, max: pref.max, step: 1, onchange: () => {
        let n = Math.round(Number(el.value));
        if (pref.min !== undefined) n = Math.max(pref.min, n);
        if (pref.max !== undefined) n = Math.min(pref.max, n);
        el.value = n; save(pref.name, n);
      } });
      wrap = el;
    }
    const labelText = tLabel(pref.label);
    const help = [pref.help ? t(pref.help) : "", info.locked ? t("Locked by your administrator.") : ""].filter(Boolean).join(" ");
    const label = h("label", {}, labelText);
    const r = h("div", { class: "field", "data-key": pref.name, "data-text": `${labelText} ${help} ${pref.name}`.toLowerCase() },
      label, wrap, help ? h("div", { class: "help" }, help) : null);
    const update = () => {
      const now = current[pref.name] || {};
      if (pref.control === "bool") el.checked = Boolean(now.value); else el.value = now.value ?? "";
      label.replaceChildren(labelText, now.hasUserValue && !now.locked
        ? h("button", { title: t("Restore Thunderbird's default"), style: { padding: "2px 6px", marginLeft: "6px" }, onclick: async () => {
          Object.assign(current, await send("tbprefs:reset", { names: [pref.name] }));
          update(); refresh(); flash();
        } }, "↺")
        : "");
    };
    update();
    rows.set(pref.name, { pref, row: r, update });
    return r;
  }

  const body = groups.map((g) => {
    const visible = g.prefs.filter((p) => current[p.name]?.exists !== false);
    if (!visible.length) return null;
    return h("div", { class: "tb-group" }, h("h3", {}, t(g.title)), ...visible.map(row));
  });

  const resetAll = h("button", { onclick: async () => {
    if (!confirm(t("Restore every setting in this section to Thunderbird's defaults?"))) return;
    const names = [...rows.keys()];
    Object.assign(current, await send("tbprefs:reset", { names }));
    for (const r of rows.values()) r.update();
    refresh(); flash();
  } }, t("Restore Thunderbird's defaults"));
  header.append(resetAll);

  const sec = h("section", { class: "sec", id: "sec-thunderbird" }, header, ...body);
  refresh();
  return sec;
}
