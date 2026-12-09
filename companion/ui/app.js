// companion/ui/app.js
// The whole window. It polls /api/status every two seconds and posts
// what the player does. There is no framework and no build step: four
// pages over one JSON document. Every sentence the window owns is in
// copy.js; the rest arrives in the snapshot from internal/app/copy.go
// and is shown as it is. Nothing on screen is ever an error's text.
//
// A region is re-rendered only when the JSON behind it changed, so the
// two-second poll never costs a focused link its focus, a hover its
// state, or an open dropdown its list.
'use strict';

const POLL_MS = 2000;
const NOTE_MS = 4000;
const FLASH_MS = 4000;
// How long the page, headline and first-paint fades run (--dur-med in styles.css).
const ENTER_MS = 160;
// The first poll gets this long before the bar says the service is not answering.
const SLOW_FIRST_POLL_MS = 1500;
// "Updated to ..." stays in the footer for this long after a new version's first launch.
const UPDATED_MS = 30000;
// The Reports page lists the newest few; the rest are one link away on the site.
const REPORT_ROWS = 10;

const $ = (id) => document.getElementById(id);

// h builds an element: h('a', {class: 'x', href: '...'}, 'text', child).
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid === undefined || kid === null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

// icon is one glyph of the site's set (icons.js, generated from
// design/assets/icons/ui), in the colour of the text around it: a custom
// glyph as one even-odd shape, a line glyph as a 2 px round stroke on the
// 24 px grid, as the site's ui/Icon draws them. Nothing on screen is a
// text glyph or an emoji: the system font a glyph falls back to is not ours.
const SVG_NS = 'http://www.w3.org/2000/svg';
function svgOf(box, body, attrs) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + box + ' ' + box);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
  svg.innerHTML = body; // generated markup from icons.js: paths and circles, never data
  return svg;
}
function icon(name, size, cls) {
  const g = UI_ICONS[name];
  const paint = g.kind === 'line'
    ? { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }
    : { fill: 'currentColor' };
  return svgOf(g.box, g.body, Object.assign({ width: String(size), height: String(size), class: 'icon' + (cls ? ' ' + cls : '') }, paint));
}

// ---- talking to the companion ----------------------------------------

// api answers {ok, data} or {ok: false, error: {code, message}}. A
// request that fails to arrive, or arrives as something other than the
// envelope, is the companion's own service being down; its message is
// ours, not the exception's.
async function api(path, body) {
  const down = { ok: false, error: { code: 'local', message: COPY.localDown } };
  try {
    const res = await fetch(path, body === undefined
      ? { cache: 'no-store' }
      : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const r = await res.json();
    if (!r || typeof r.ok !== 'boolean') return down;
    if (!r.ok) r.error = { code: (r.error && r.error.code) || '', message: (r.error && r.error.message) || COPY.localDown };
    return r;
  } catch (e) {
    return down;
  }
}

// ---- small shared pieces ---------------------------------------------

const timers = new Map();
// note writes a message under a control. A success clears itself after
// four seconds; a failure stays until the next action.
function note(id, kind, text) {
  const el = $(id);
  clearTimeout(timers.get(id));
  el.className = 'note' + (kind === 'bad' ? ' bad' : kind === 'ok' ? ' ok' : '');
  el.replaceChildren();
  if (text && kind === 'ok') el.append(icon('check', 14));
  if (text) el.append(document.createTextNode(text));
  if (text && kind !== 'bad') timers.set(id, setTimeout(() => { el.replaceChildren(); }, NOTE_MS));
}

// busy disables a button and gives it a "doing it" label while fn runs.
// Its glyph, if it has one, comes back with its label.
async function busy(btn, label, fn) {
  const was = [...btn.childNodes];
  btn.disabled = true;
  btn.textContent = label;
  try {
    return await fn();
  } finally {
    btn.disabled = false;
    btn.replaceChildren(...was);
  }
}

function dot(tone) { return h('span', { class: 'dot ' + tone, 'aria-hidden': 'true' }); }

// An external link: the real href stays (for the status bar and for
// copying), the click goes through the companion, which opens the
// system browser. The webview never opens a window of its own.
function ext(text, url, props) {
  return h('a', Object.assign({ href: url, 'data-open': '' }, props || {}), text);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[data-open]');
  if (!a) return;
  e.preventDefault();
  openLink(a.getAttribute('href'));
});
async function openLink(url) {
  if (!url || url === '#') return;
  const r = await api('api/open', { url });
  if (!r.ok) showBar('tray-bar', r.error.message, 6000);
}
let barTimer = null;
function showBar(id, text, ms) {
  const bar = $(id);
  bar.hidden = false;
  if (id === 'poll-bar') {
    // The poll bar is the one with a mark: the companion's service is not answering.
    bar.replaceChildren(dot('bad'), h('span', { text }));
  } else {
    const t = bar.querySelector('span') || bar;
    t.textContent = text;
  }
  clearTimeout(barTimer);
  if (ms) barTimer = setTimeout(() => { bar.hidden = true; }, ms);
}

// copiedLabel is the "Copied." a Copy link button says for two seconds,
// with the check before it, then goes back to its own words.
function copiedLabel(btn, was, copied) {
  btn.replaceChildren(icon('check', 14), copied);
  btn.classList.add('ok');
  setTimeout(() => { btn.classList.remove('ok'); btn.replaceChildren(...[].concat(was)); }, 2000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const ta = h('textarea', { 'aria-hidden': 'true', style: 'position:fixed;left:-1000px' });
    ta.value = text;
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    ta.remove();
    return ok;
  }
}

// ---- regions: render only what changed -------------------------------

const cache = {};

// region renders into a container when the data behind it changed. A
// focused control inside it, and anything the player typed into an
// input marked data-keep, survive the render.
function region(name, container, data, render) {
  const key = JSON.stringify(data);
  if (cache[name] === key) return false;
  cache[name] = key;
  const active = document.activeElement;
  const fid = active && container.contains(active) ? active.getAttribute('data-fid') : null;
  const kept = {};
  for (const el of container.querySelectorAll('[data-keep]')) kept[el.getAttribute('data-keep')] = el.value;
  render(container);
  for (const el of container.querySelectorAll('[data-keep]')) {
    const v = kept[el.getAttribute('data-keep')];
    if (v !== undefined && !el.value) el.value = v;
  }
  if (fid) {
    const again = container.querySelector('[data-fid="' + fid + '"]');
    if (again) again.focus();
  }
  return true;
}

// ---- navigation ------------------------------------------------------

let page = null;
let snap = null;
const local = { pairOpen: false, confirmForget: false, forgot: false, flash: false, flashDrawn: false, copied: false, busyPair: false, starting: false, checkError: '', pollFailed: false, installingAddon: '', addonError: '', updateDismissed: false };

// replay adds a class for one animation's length, so a class that was
// already there plays again.
function replay(el, cls, ms) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

function show(name, focus) {
  const leaving = page;
  page = name;
  for (const s of document.querySelectorAll('main section')) s.hidden = s.id !== name;
  // The incoming page eases in; the outgoing one is simply gone, and a
  // poll that only changes data never gets here.
  if (leaving !== null && leaving !== name) replay($(name), 'enter', ENTER_MS);
  for (const b of document.querySelectorAll('.door')) {
    if (b.dataset.page === name) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  }
  if (leaving === 'settings' && name !== 'settings') resetSettings();
  if (leaving === 'device' && name !== 'device') { local.confirmForget = false; local.forgot = false; local.flash = false; if (snap) renderDevice(snap); }
  if (focus) $(name).querySelector('h2').focus();
}

// Each door is its glyph and its label; at the minimum width the label folds away and shows on
// hover (styles.css, data-label).
for (const b of document.querySelectorAll('.door')) {
  b.replaceChildren(icon(b.dataset.icon, 20), h('span', { class: 'label', text: COPY.nav[b.dataset.page] }));
  b.dataset.label = COPY.nav[b.dataset.page];
  b.addEventListener('click', () => show(b.dataset.page, true));
}
for (const s of document.querySelectorAll('main section')) s.querySelector('h2').textContent = COPY.pages[s.id];

// ---- Status ----------------------------------------------------------

// The key of the headline last drawn: a change of state fades the card in,
// a poll that leaves the state alone never does.
let lastHeadlineKey = null;

// unavailableHeadline is what Status says while the companion's own
// service does not answer: grey, no button, the last numbers dimmed below.
function unavailableHeadline() {
  return { key: 'unavailable', tone: 'off', title: COPY.status.unavailableTitle, sub: COPY.status.unavailableSub };
}

function renderStatus(s) {
  const p = s.pipeline;
  const failed = local.pollFailed;
  const hd = failed ? unavailableHeadline() : s.headline;
  const reportURL = p.report_id ? s.site_base_url + '/reports/' + p.report_id : '';
  $('status-rows').classList.toggle('dim', failed);
  $('installs').classList.toggle('dim', failed);

  // The fights the site holds, as the headline's figure while a report is open and a number says it.
  const fr = FORMAT.fightRows(p, COPY.status);
  const figure = !failed && fr.show && /^\d+$/.test(fr.text) ? Number(fr.text) : null;
  const open = (s.reports || []).find((r) => r.key === p.report_key) || {};
  const report = p.report_id ? { zone: open.zone || '', credit: s.credit,
    started: FORMAT.when(open.started_at, new Date(), COPY.reports),
    visibility: COPY.settings.visibilitySaved[s.visibility] || '',
    written: p.last_append ? FORMAT.ago(p.last_append, new Date()) : '' } : (p.report_key ? 'starting' : 'none');
  // While logging, the report being written is the headline's foot; the facts plate keeps the rest.
  const heroReport = !failed && hd.key === 'logging' && typeof report === 'object' ? report : null;
  region('headline', $('headline'), { hd, reportURL, figure, heroReport }, (el) => {
    el.dataset.tone = hd.tone;
    el.dataset.key = hd.key;
    el.replaceChildren(...headlineView(hd, figure, heroReport, reportURL));
    if (hd.key !== lastHeadlineKey) {
      lastHeadlineKey = hd.key;
      replay(el, 'enter', ENTER_MS);
    }
  });

  const rows = {
    report, heroReport: !!heroReport,
    held: p.held || null, figure,
    // The words, not the time: the relative time moves on its own, and the
    // region only redraws when what it holds changes.
    lastSync: lastSyncRow(s.last_sync),
    fights: p.fights, queued: p.queued, queuedFights: p.queued_fights || 0, open: !!(p.report_key || p.report_id), addon: s.addon_line, stale: s.addon_stale, never: s.addon_never, help: s.addon_help, title: s.addon_seen_title,
    // The Check for builds now button and the line it leaves. The words are
    // computed here, like the Last sync row's, so they move on their own.
    paired: s.paired,
    addon: FORMAT.addonRows(s.addon_update),
    installing: local.installingAddon,
    installError: local.addonError,
    checked: s.builds_checked ? FORMAT.checkedLine(s.builds_checked, new Date(), COPY.status) : '',
    checking: checkBuilds.running,
    canCheck: checkBuilds.canPress(),
    checkError: local.checkError,
    failed,
  };
  region('status-rows', $('status-rows'), rows, (el) => {
    el.replaceChildren();
    if (rows.failed) el.append(h('div', { class: 'stale-cap', text: COPY.status.lastKnown }));
    if (!rows.heroReport) {
      let cell;
      if (rows.report === 'none') cell = h('span', { class: 'v muted', text: COPY.status.noReport });
      else if (rows.report === 'starting') cell = h('span', { class: 'v', text: COPY.status.starting });
      else cell = h('span', { class: 'v' }, ...reportFacts(rows.report));
      el.append(h('div', { class: 'row' }, h('span', { class: 'k', text: COPY.status.rows.report }), cell));
    }
    // An open report with no fight yet says so, rather than a bare 0 that reads as lost;
    // with no report open the count is "None yet", like the Current report row above it.
    // Every count is in the body face with tabular digits.
    // The count is the headline's figure once it is a number; the row stays for the words.
    if (fr.show && rows.figure === null) {
      el.append(h('div', { class: 'row' }, h('span', { class: 'k', text: COPY.status.rows.fights }),
        h('span', { class: 'v' }, fr.text, fr.help && !rows.failed ? h('span', { class: 'sub', text: fr.help }) : null)));
    }
    if (fr.show && (fr.queued > 0 || rows.held)) {
      el.append(h('div', { class: 'row' }, h('span', { class: 'k', text: COPY.status.rows.queued }),
        h('span', { class: 'v' + (rows.held ? ' amber' : '') }, String(fr.queued || p.queued_fights || 0),
          rows.held ? h('span', { class: 'sub warn', text: COPY.status.held(rows.held) }) : null)));
    }
    const v = h('span', { class: 'v' + (s.addon_stale ? ' amber' : '') + (s.addon_never ? ' muted' : ''), title: s.addon_seen_title || null, text: s.addon_line });
    // A sync over a day old, and no sync at all, each say what to do.
    if ((s.addon_stale || s.addon_never) && s.addon_help) v.append(h('span', { class: 'sub', text: s.addon_help }));
    // What is installed, line by line (one line when all is current), and where it is missing the button that puts it there.
    for (const l of FORMAT.addonSummary(rows.addon.lines, COPY.status.upToDate)) v.append(h('span', { class: 'sub', text: l.text }));
    if (rows.checked) v.append(h('span', { class: 'sub', text: rows.checked }));
    if (s.builds_waiting) v.append(h('span', { class: 'sub', text: s.builds_waiting }));
    if (rows.installError) v.append(h('span', { class: 'sub warn', text: rows.installError }));
    for (const o of rows.addon.offers) {
      const working = rows.installing === o.path;
      v.append(h('button', { class: 'btn secondary sm check-builds', type: 'button', 'data-fid': 'install-addon-' + o.path,
        disabled: !!rows.installing || rows.failed, onclick: () => onInstallAddon(o.path) },
      working ? h('span', { class: 'spinner small', 'aria-hidden': 'true' }) : null,
      working ? COPY.status.installingAddon : o.label));
    }
    if (rows.checkError) v.append(h('span', { class: 'sub warn', text: rows.checkError }));
    // Fetch my builds sits under the row's name, in the space the label leaves, not on a line of its own.
    const k = h('span', { class: 'k', text: COPY.status.rows.addon });
    if (rows.paired) {
      k.append(h('button', { class: 'quiet small check-builds', type: 'button', 'data-fid': 'check-builds',
        disabled: rows.checking || !rows.canCheck || rows.failed, onclick: onCheckBuilds },
      rows.checking ? h('span', { class: 'spinner small', 'aria-hidden': 'true' }) : null,
      rows.checking ? COPY.status.checking : COPY.status.checkBuilds));
    }
    el.append(h('div', { class: 'row' }, k, v));
    const ls = rows.lastSync;
    if (ls) {
      el.append(h('div', { class: 'row' }, h('span', { class: 'k', text: COPY.status.rows.lastSync }),
        h('span', { class: 'v' + (ls.tone ? ' ' + ls.tone : ''), title: ls.title || null, text: ls.text })));
    }
  });

  region('installs', $('installs'), { installs: s.installs, key: s.headline.key, budget: FORMAT.pathBudget(window.innerWidth, true) }, (el) => {
    el.replaceChildren();
    if (!s.installs.length) {
      // The headline above already says it once when it is the no-folder state.
      if (s.headline.key === 'no_folder') {
        el.append(h('p', { class: 'note', text: COPY.status.noFolders }));
      } else {
        el.append(h('p', { class: 'note' }, COPY.status.noInstall + ' ', h('button', { class: 'quiet small', type: 'button', 'data-fid': 'no-install-settings', onclick: () => show('settings', true) }, COPY.status.noInstallLink), '.'));
      }
      return;
    }
    for (const i of s.installs) el.append(installRow(i, s.headline.key));
  });
}

// headlineView is the ornate plate's content: the state with its dot and one line, the fights
// figure at the right, and a foot with the report being written, or the one thing to do.
function headlineView(hd, figure, heroReport, reportURL) {
  // Connecting shows a spinner where every other state has its dot.
  // Signed out is a resting state, not a fault: its dot is grey, as in the chip.
  const account = hd.key === 'not_connected' || hd.key === 'signed_out';
  const mark = hd.key === 'connecting' ? h('span', { class: 'spinner', 'aria-hidden': 'true' }) : dot(account ? 'off' : hd.tone);
  const top = h('div', { class: 'top' },
    h('div', { class: 'lead' }, h('div', { class: 'title' }, mark, h('span', { text: hd.title })), h('p', { class: 'sub', text: hd.sub })),
    figure === null ? null : h('div', { class: 'fig' }, h('b', { text: String(figure) }), h('span', { text: COPY.status.figFights(figure) })));
  const foot = [];
  if (heroReport) foot.push(h('div', { class: 'report' }, ...reportFacts(heroReport)));
  if (hd.action) {
    // Signing in is the window's one primary action: it opens the browser from here.
    foot.push(h('button', { class: 'btn primary', type: 'button', 'data-fid': 'headline-action',
      onclick: account ? () => { show('device', false); startConnect(); } : () => show(hd.action.page, true) }, hd.action.label));
    if (account) foot.push(h('span', { class: 'fine', text: COPY.device.signInNote }));
  }
  if (hd.key === 'logging' && reportURL) {
    foot.push(ext([COPY.status.reportLogging, icon('chevron-right', 14)], reportURL, { class: 'quiet end', 'data-fid': 'headline-report' }));
  }
  return foot.length ? [top, h('div', { class: 'foot' }, ...foot)] : [top];
}

// reportFacts is the report being written: "Onyxia's Lair · Today 7:02 pm · public", the credit
// only when it is missing (in the warning ink, its help as the title), the log's last write under it.
function reportFacts(report) {
  const cr = FORMAT.currentReport(report, COPY.status);
  const facts = [cr.lead, report.started, report.visibility].filter(Boolean).join(cr.separator);
  return [
    h('span', { title: cr.help || null }, facts,
      cr.credited ? null : [cr.separator, h('span', { class: cr.noName ? 'muted-word' : 'warn', text: cr.credit })]),
    report.written ? h('span', { class: 'sub written', text: COPY.status.logWritten(report.written) }) : null,
  ];
}

// lastSyncRow is the Last sync row's words, or null when the Addon row's
// install line says it all.
function lastSyncRow(ls) {
  if (!ls) return null;
  if (ls.state === 'sent') {
    return { text: COPY.status.lastSyncSent(ls.count, FORMAT.ago(ls.at, new Date())), title: ls.title };
  }
  if (ls.state === 'refused') return { text: ls.line, tone: 'amber' };
  if (ls.state === 'none') return { text: ls.line, tone: 'muted' };
  return null;
}

// checkBuilds is the Check for builds now button's state: one press at a
// time and one every half minute (FORMAT.checker).
const checkBuilds = FORMAT.checker(async () => {
  local.checkError = '';
  const r = await api('api/builds/check', {});
  if (r.ok) applySnapshot(r.data);
  else local.checkError = r.error.message;
}, Date.now);

// onInstallAddon is the Install the addon into <folder> button: one at a time, and the
// answer is the snapshot that shows the new version lines, or a sentence under the row.
async function onInstallAddon(path) {
  local.installingAddon = path;
  local.addonError = '';
  if (snap) renderStatus(snap);
  const r = await api('api/addon/install', { path });
  local.installingAddon = '';
  if (r.ok) applySnapshot(r.data);
  else local.addonError = r.error.message;
  if (snap) renderStatus(snap);
}

async function onCheckBuilds() {
  const pressed = checkBuilds.press();
  if (snap) renderStatus(snap); // "Checking…" now, not when the poll next comes round
  await pressed;
  if (snap) renderStatus(snap);
}

function installRow(i, headlineKey) {
  const top = h('div', { class: 'top-line' },
    h('span', { class: 'name', text: i.flavor_name || i.flavor }),
    i.watching ? h('span', { class: 'tag', title: COPY.status.watchingTitle, text: COPY.status.watching }) : null,
    advancedLabel(i, headlineKey),
    h('span', { class: 'played', text: FORMAT.lastPlayed(i.last_played, new Date(), COPY.status) }));
  const row = h('div', { class: 'install' }, top,
    h('span', { class: 'path', title: i.path, text: FORMAT.pathTruncate(i.path, FORMAT.pathBudget(window.innerWidth, true)) }));
  // The instruction lives in the headline when the headline is about
  // advanced logging; a row keeps its short line only for the watched
  // install, and an install the player is not logging has none.
  const adv = FORMAT.advancedView(i, headlineKey, COPY.status);
  if (adv.help) row.append(h('p', { class: 'help-line', text: adv.help }));
  return row;
}

function advancedLabel(i, headlineKey) {
  const adv = FORMAT.advancedView(i, headlineKey, COPY.status);
  if (adv.kind === 'unknown') return h('span', { class: 'adv', text: adv.text });
  if (adv.kind === 'on') return h('span', { class: 'adv on' }, icon('check', 14), adv.text);
  if (adv.kind === 'muted') return h('span', { class: 'adv', text: adv.text });
  return h('span', { class: 'adv off' }, dot('warn'), adv.text);
}

// ---- Reports ---------------------------------------------------------

function renderReports(s) {
  const all = $('reports-all');
  if (all.getAttribute('href') !== s.site_base_url + '/logs') all.setAttribute('href', s.site_base_url + '/logs');
  $('report-panel').classList.toggle('dim', local.pollFailed);
  // Signed out, the one next step is signing in; the link would compete with it.
  all.hidden = !s.paired;

  const shown = s.reports.slice(0, REPORT_ROWS);
  region('reports', $('report-panel'), { reports: s.reports, paired: s.paired, site: s.site_base_url }, (el) => {
    el.replaceChildren();
    if (!s.reports.length) {
      const box = h('div', { class: 'empty' });
      if (!s.paired) {
        box.append(h('p', { class: 'big-line', text: COPY.reports.unpairedTitle }),
          h('button', { class: 'btn primary', type: 'button', onclick: () => { show('device', false); startConnect(); } }, COPY.reports.unpairedButton));
      } else {
        box.append(h('p', { class: 'big-line', text: COPY.reports.emptyTitle }),
          h('p', { class: 'note', text: COPY.reports.emptyBody }));
      }
      el.append(box);
      return;
    }
    const list = h('ul', { class: 'reports' });
    const now = new Date();
    const usual = FORMAT.usualCredit(shown);
    for (const r of shown) list.append(reportRow(r, now, usual));
    const fights = s.reports.reduce((n, r) => n + (r.fights || 0), 0);
    el.append(h('div', { class: 'band' }, h('b', { text: COPY.reports.band(s.reports.length, fights) })), list);
  });
}

// reportRow: a marker, the zone and one meta line, and Copy link. The whole
// row is the link to the report; only the credit that is missing is loud.
function reportRow(r, now, usual) {
  const zone = r.zone || COPY.reports.unnamed;
  const title = r.url ? ext(zone, r.url, { 'data-fid': 'report-' + r.key }) : h('span', { text: zone });
  // The marker column is always there so the rows line up: a live dot while
  // the report is open, a ring when it never reached the site, else empty.
  const marker = h('span', { class: 'marker' + (!r.done ? ' live' : (!r.url ? ' pending' : '')), 'aria-hidden': 'true' });
  const credit = COPY.status.credit;
  const cr = FORMAT.reportCredit(r, credit);
  const lead = credit.credited('');
  const parts = [FORMAT.when(r.started_at, now, COPY.reports), COPY.reports.fights(r.fights)];
  if (!r.done) parts.push(h('span', { class: 'live', text: COPY.reports.inProgress }));
  if (cr.kind === 'absent') {
    // The site has no such report yet, so there is nothing to credit: one muted phrase, no orange.
    parts.push(h('span', {}, COPY.reports.notOnSite + credit.separator + COPY.reports.notOnSiteWhen));
  } else if (cr.kind === 'credited') {
    // The usual name is said once, by the page; a row names only another character.
    if (r.credit.name !== usual) parts.push(h('span', {}, lead, h('span', { class: 'who', text: cr.text.slice(lead.length) })));
  } else if (cr.kind === 'noname') {
    parts.push(h('span', {}, cr.text));
  } else {
    parts.push(h('span', { class: 'not-credited', title: credit.notYetHelp, text: cr.text }));
  }
  const meta = h('div', { class: 'when' });
  parts.forEach((p, n) => { if (n) meta.append(credit.separator); meta.append(p); });
  const li = h('li', {}, marker, h('div', { class: 'what' }, h('div', { class: 'zone' }, title), meta));
  if (r.url) {
    const btn = h('button', { class: 'quiet small', type: 'button', 'data-fid': 'copy-' + r.key }, COPY.reports.copyLink);
    btn.addEventListener('click', async () => {
      if (await copyText(r.url)) copiedLabel(btn, COPY.reports.copyLink, COPY.reports.copied);
    });
    li.append(btn);
  } else {
    li.append(h('span'));
  }
  return li;
}

// ---- Device ----------------------------------------------------------

function renderDevice(s) {
  const c = s.connect;
  const connecting = !s.paired && (c.state === 'waiting' || c.state === 'blocked');
  const data = {
    paired: s.paired, who: s.account_label, signedOut: s.signed_out ? s.signed_out.account_label || true : null, backend: s.token_backend, backendName: s.token_backend_name,
    api: s.api_base_url, name: s.device_name, site: s.site_base_url,
    c: { state: c.state, code: c.user_code, url: c.url, trouble: c.trouble, message: c.message, expires: c.expires_at },
    l: { open: local.pairOpen, confirm: local.confirmForget, forgot: local.forgot, flash: local.flash, copied: local.copied, busy: local.busyPair, starting: local.starting },
  };
  region('device', $('device-panel'), data, (el) => {
    if (s.paired) el.replaceChildren(...pairedView(s));
    else if (connecting) el.replaceChildren(...signingInView(c));
    else el.replaceChildren(...notConnectedView(s, c));
  });
  tickCountdown();
}

// hero is the page's ornate plate: the state line, then what goes with it.
function hero(stateLine, ...body) {
  return h('div', { class: 'plate ornate hero device-hero' }, stateLine, ...body);
}

function notConnectedView(s, c) {
  const failed = c.state === 'failed';
  const body = [];
  if (failed && c.message) body.push(h('div', { class: 'reason', role: 'alert', text: c.message }));
  if (s.signed_out) body.push(h('div', { class: 'reason', role: 'alert', text: COPY.device.signedOutBar(s.signed_out.account_label) }));
  body.push(h('p', { class: 'lede', text: COPY.device.intro }));
  const btn = h('button', { class: 'btn primary', type: 'button', id: 'connect', 'data-fid': 'connect',
    onclick: startConnect });
  btn.append(local.starting ? COPY.device.starting : (failed ? COPY.device.tryAgain : COPY.device.signIn));
  if (local.starting) btn.disabled = true;
  body.push(h('div', { class: 'buttons' }, btn));
  body.push(h('p', { class: 'fine', text: COPY.device.signInNote }));

  const open = local.pairOpen || failed;
  const fb = h('div', { class: 'fallback' });
  if (!open) {
    fb.append(h('button', { class: 'quiet small', type: 'button', 'data-fid': 'fallback-toggle',
      'aria-expanded': 'false', onclick: () => { local.pairOpen = true; renderDevice(snap); const i = $('pair-code'); if (i) i.focus(); } },
    COPY.device.fallbackToggle));
  } else {
    fb.append(pairForm());
  }
  body.push(fb);
  body.push(h('p', { class: 'note', id: 'device-note', role: 'status' }));
  return [hero(h('div', { class: 'state-line' }, dot('off'), COPY.device.notConnected), ...body)];
}

function pairForm() {
  const input = h('input', { id: 'pair-code', class: 'mono', 'data-keep': 'pair-code', 'data-fid': 'pair-code', autocomplete: 'off',
    spellcheck: 'false', placeholder: COPY.device.fallbackPlaceholder, 'aria-describedby': 'pair-help' });
  const submit = h('button', { class: 'btn secondary sm', type: 'submit', id: 'pair', 'data-fid': 'pair' },
    local.busyPair ? COPY.device.fallbackBusy : COPY.device.fallbackButton);
  if (local.busyPair) submit.disabled = true;
  return h('form', { id: 'pair-form', onsubmit: onPair },
    h('label', { for: 'pair-code', text: COPY.device.fallbackLabel }),
    input,
    h('p', { class: 'help', id: 'pair-help', text: COPY.device.fallbackHelp }),
    submit);
}

function signingInView(c) {
  const body = [
    // The browser-blocked state has its own sentence below, in place of this one.
    c.state === 'blocked' ? null : h('p', { class: 'lede', text: COPY.device.opened }),
    // The code in the inset well, the time it has left at the right.
    h('div', { class: 'code-row' },
      h('div', {}, h('p', { class: 'code-label', text: COPY.device.checkCode }), h('span', { class: 'code', text: c.user_code })),
      h('p', { class: 'fine expires countdown', id: 'countdown', 'data-expires': c.expires_at || '' })),
    h('div', { class: 'expiry', 'aria-hidden': 'true' }, h('i', { id: 'expiry-fill' })),
  ];
  if (c.trouble) body.push(h('p', { class: 'note warn', role: 'status', text: COPY.device.trouble }));
  if (c.state === 'blocked') {
    body.push(h('p', { class: 'lede', text: COPY.device.blocked }));
    body.push(h('div', { class: 'link-field' },
      h('input', { class: 'mono', readonly: true, value: c.url, 'aria-label': COPY.device.linkLabel, onfocus: (e) => e.target.select() })));
  }
  const buttons = [];
  if (c.state === 'blocked') {
    buttons.push(h('button', { class: 'btn primary', type: 'button', 'data-fid': 'copylink', onclick: async (e) => {
      const btn = e.currentTarget;
      if (await copyText(c.url)) copiedLabel(btn, COPY.device.copyLink, COPY.device.copied);
    } }, COPY.device.copyLink));
  } else {
    buttons.push(h('button', { class: 'btn secondary', type: 'button', 'data-fid': 'reopen', onclick: onReopen }, COPY.device.reopen));
  }
  buttons.push(h('button', { class: 'btn danger', type: 'button', 'data-fid': 'cancel', onclick: onCancel }, COPY.device.cancel));
  body.push(h('div', { class: 'buttons' }, ...buttons));
  body.push(h('p', { class: 'note', id: 'device-note', role: 'status' }));
  return [hero(h('div', { class: 'state-line' }, h('span', { class: 'spinner', 'aria-hidden': 'true' }),
    h('span', { role: 'status', text: COPY.device.waiting })), ...body)];
}

function pairedView(s) {
  const lead = [];
  if (local.flash) {
    // The check draws once, on the render that first has the flash; a redraw
    // while the four seconds run shows it settled.
    const first = !local.flashDrawn;
    local.flashDrawn = true;
    lead.push(h('p', { class: 'connected-flash' + (first ? ' draw' : ''), role: 'status' }, icon('check', 14), COPY.device.flash));
    if (first) replay($('device-panel'), 'flash', 1200);
  }
  // The device's name and the API it talks to, one mono line under the state.
  lead.push(h('p', { class: 'device-id mono', text: s.device_name + COPY.device.joint + s.api_base_url.replace(/^https?:\/\//, '') }));
  const out = [
    hero(h('div', { class: 'state-line' }, dot('on'), COPY.device.connectedAs(s.account_label)), ...lead),
    // Where the key lives, in the player's words; never a warning colour: the file fallback still uploads.
    h('div', { class: 'plate facts' }, ...deviceFacts(s).map(([k, v]) => h('div', { class: 'row' }, h('span', { class: 'k', text: k }), h('span', { class: 'v', text: v })))),
    h('div', { class: 'buttons' },
      h('button', { class: 'btn secondary', type: 'button', 'data-fid': 'my-reports', onclick: () => openLink(s.site_base_url + '/logs') }, COPY.device.openReports),
      h('button', { class: 'btn danger', type: 'button', 'data-fid': 'forget', onclick: askForget }, COPY.device.forget)),
    h('p', { class: 'note', id: 'device-note', role: 'status' }),
  ];
  if (local.confirmForget) out.push(forgetDialog());
  return out;
}

// forgetDialog is the Forget confirm: the ornate plate on the scrim. Focus starts on Cancel
// (askForget), Escape and a click on the scrim cancel.
function forgetDialog() {
  return h('div', { class: 'scrim', onclick: (e) => { if (e.target === e.currentTarget) cancelForget(true); } },
    h('div', { class: 'plate ornate dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'forget-title', 'aria-describedby': 'forget-body' },
      h('h3', { id: 'forget-title', text: COPY.device.forgetTitle }),
      h('p', { id: 'forget-body', text: COPY.device.forgetBody }),
      h('div', { class: 'acts' },
        h('button', { class: 'btn secondary', type: 'button', id: 'forget-no', 'data-fid': 'forget-no', onclick: () => cancelForget(true) }, COPY.device.forgetNo),
        h('button', { class: 'btn danger', type: 'button', id: 'forget-yes', 'data-fid': 'forget-yes', onclick: onForget }, COPY.device.forgetYes))));
}

// deviceFacts are the connected page's rows: where the key is kept and
// what this PC has done. Visibility and credit live on Settings and Status.
function deviceFacts(s) {
  const reports = s.reports || [];
  const facts = [
    [COPY.device.savedIn, s.token_backend_name],
    [COPY.device.uploaded, COPY.device.uploadedValue(reports.length, reports.reduce((n, r) => n + (r.fights || 0), 0))],
  ];
  if (s.addon_seen_at) facts.push([COPY.device.addonSeen, FORMAT.ago(s.addon_seen_at, new Date())]);
  facts.push([COPY.device.engine, s.engine_version]);
  return facts.filter(([, v]) => v);
}

function renderForgotten(s, revoked) {
  // After forgetting the page is the not-connected view, with one line
  // that says what did and did not happen: removed from the account, or
  // forgotten here only because the site could not be reached.
  const n = $('device-note');
  if (!n) return;
  n.className = 'note';
  if (revoked) { n.replaceChildren(COPY.device.forgottenRemoved); return; }
  n.replaceChildren(COPY.device.forgottenLocal, ext(COPY.device.forgottenLink, s.site_base_url + '/account'), COPY.device.forgottenLocalEnd);
}

function askForget() {
  local.confirmForget = true;
  renderDevice(snap);
  const no = $('forget-no');
  if (no) no.focus();
}

function cancelForget(refocus) {
  local.confirmForget = false;
  renderDevice(snap);
  if (refocus) { const b = document.querySelector('[data-fid="forget"]'); if (b) b.focus(); }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && local.confirmForget) { e.preventDefault(); cancelForget(true); }
});

async function onForget(e) {
  const r = await busy(e.target, COPY.device.forgetting, () => api('api/unpair', {}));
  local.confirmForget = false;
  if (!r.ok) { applySnapshot(snap); note('device-note', 'bad', r.error.message); return; }
  local.forgot = true;
  local.pairOpen = false;
  applySnapshot(r.data);
  renderForgotten(r.data, r.data.revoked);
}

async function startConnect() {
  local.starting = true;
  local.forgot = false;
  renderDevice(snap);
  const r = await api('api/connect', {});
  local.starting = false;
  if (!r.ok) { renderDevice(snap); note('device-note', 'bad', r.error.message); return; }
  applySnapshot(r.data);
}

async function onReopen(e) {
  const r = await busy(e.target, '...', () => api('api/connect/reopen', {}));
  if (!r.ok) { note('device-note', 'bad', r.error.message); return; }
  applySnapshot(r.data);
}

async function onCancel() {
  const r = await api('api/connect/cancel', {});
  if (!r.ok) { note('device-note', 'bad', r.error.message); return; }
  applySnapshot(r.data);
  const b = document.querySelector('[data-fid="connect"]');
  if (b) b.focus();
}

async function onPair(e) {
  e.preventDefault();
  const input = $('pair-code');
  const code = input.value.trim();
  if (!code) { note('device-note', 'bad', COPY.device.emptyCode); input.focus(); return; }
  local.busyPair = true;
  renderDevice(snap);
  const r = await api('api/pair', { code });
  local.busyPair = false;
  if (!r.ok) {
    renderDevice(snap);
    note('device-note', 'bad', r.error.message);
    const i = $('pair-code');
    if (i) i.focus();
    return;
  }
  const i = $('pair-code');
  if (i) i.value = '';
  local.pairOpen = false;
  applySnapshot(r.data);
}

// A countdown that ticks without re-rendering anything. The expiry bar
// under it is the share of the ten minutes left; its width eases over the
// second until the next tick, so it moves without a redraw.
function tickCountdown() {
  const el = $('countdown');
  if (!el || !el.dataset.expires) return;
  const now = new Date();
  const t = FORMAT.countdown(el.dataset.expires, now);
  el.textContent = COPY.device.countdown(t.m, t.s);
  el.classList.toggle('late', FORMAT.lastMinute(el.dataset.expires, now));
  const fill = $('expiry-fill');
  if (fill) fill.style.width = (FORMAT.expiryShare(el.dataset.expires, now) * 100) + '%';
}
setInterval(tickCountdown, 1000);

// ---- Settings --------------------------------------------------------

let baseline = null; // the saved values the form was last filled with; null before the first fill
let saving = false;

function charValue(s) {
  return s.logging_character ? FORMAT.characterValue(s.logging_character) : '';
}

function formValues() {
  return { visibility: $('visibility').value, character: $('logging-character').value, keep: $('keep-addon').checked };
}

function dirty() {
  if (baseline === null) return false;
  const v = formValues();
  return v.visibility !== baseline.visibility || v.character !== baseline.character || v.keep !== baseline.keep;
}

function syncSave() {
  const strip = FORMAT.saveStrip(dirty(), saving, COPY.settings);
  $('save').disabled = !strip.enabled;
  $('save-state').textContent = strip.text;
  $('visibility-help').textContent = COPY.settings.visibilityHelp[$('visibility').value] || '';
  $('visibility-help').title = $('visibility-help').textContent;
}

function keepOf(s) { return s.keep_addon_updated !== false; }

// fillSettings puts the saved values into the form: on first load, and
// again when the player leaves the page with changes unsaved.
function fillSettings(s) {
  baseline = { visibility: s.visibility, character: charValue(s), keep: keepOf(s) };
  $('visibility').value = s.visibility;
  $('keep-addon').checked = baseline.keep;
  const select = $('logging-character');
  select.replaceChildren(h('option', { value: '', text: FORMAT.automaticLabel(s.detected_character, COPY.settings) }));
  for (const c of s.characters) {
    select.append(h('option', { value: FORMAT.characterValue(c), text: FORMAT.characterLabel(c, COPY.settings.rulesets) }));
  }
  select.value = baseline.character;
  if (select.value !== baseline.character) select.value = '';
  syncSave();
}

function resetSettings() {
  if (snap && dirty()) fillSettings(snap);
}

function renderSettings(s) {
  // The form is rewritten from the snapshot only when nothing has been
  // changed: unsaved edits are never overwritten by the poll.
  const formKey = { v: s.visibility, c: s.characters, l: charValue(s), d: s.detected_character, k: keepOf(s) };
  if (!dirty() && JSON.stringify(formKey) !== cache['settings-form']) {
    cache['settings-form'] = JSON.stringify(formKey);
    fillSettings(s);
  }

  region('folders', $('folder-list'), { installs: s.installs, pending: s.watch_pending, budget: FORMAT.pathBudget(window.innerWidth) }, (el) => {
    el.replaceChildren();
    if (!s.installs.length) {
      el.append(h('li', {}, h('span', { class: 'note', text: COPY.settings.noFolders })));
      return;
    }
    for (const i of s.installs) {
      // The name and when it was last played share a line, so the three
      // fields and Save stay together on a short window.
      const where = h('div', { class: 'where' },
        h('div', { class: 'head' }, h('span', { class: 'name', text: i.flavor_name || i.flavor }),
          h('span', { class: 'played', text: FORMAT.lastPlayed(i.last_played, new Date(), COPY.status) })),
        h('span', { class: 'path', title: i.path, text: FORMAT.pathTruncate(i.path, FORMAT.pathBudget(window.innerWidth)) }));
      const side = i.added
        ? h('button', { class: 'quiet small danger-text', type: 'button', 'data-fid': 'remove-' + i.path, onclick: (e) => onRemove(e.currentTarget, i.path) }, COPY.settings.remove)
        : h('span', { class: 'auto', text: COPY.settings.foundAutomatically });
      el.append(h('li', {}, where, side));
    }
  });
}

// A narrower window shortens the Settings paths; the poll would not notice a resize.
window.addEventListener('resize', () => { if (snap) { renderSettings(snap); renderStatus(snap); } });
$('visibility').addEventListener('change', syncSave);
$('logging-character').addEventListener('change', syncSave);
$('keep-addon').addEventListener('change', syncSave);

$('add-folder').addEventListener('click', async (e) => {
  note('folder-note', 'ok', '');
  const r = await busy(e.target, COPY.settings.adding, () => api('api/folders/pick', {}));
  if (!r.ok) { note('folder-note', 'bad', r.error.message); return; }
  const before = snap ? snap.installs.length : 0;
  applySnapshot(r.data);
  if (r.data.installs.length > before) note('folder-note', 'ok', r.data.watch_pending ? COPY.settings.folderAddedPending : COPY.settings.folderAdded);
});

async function onRemove(btn, path) {
  note('folder-note', 'ok', '');
  const r = await busy(btn, COPY.settings.removing, () => api('api/folders/remove', { path }));
  if (!r.ok) { note('folder-note', 'bad', r.error.message); return; }
  applySnapshot(r.data);
  note('folder-note', 'ok', COPY.settings.folderRemoved);
}

$('save').addEventListener('click', async () => {
  note('folder-note', 'ok', '');
  const v = formValues();
  const visibilityChanged = v.visibility !== baseline.visibility;
  const keepChanged = v.keep !== baseline.keep;
  const picked = v.character;
  const [region, ruleset, name] = picked ? picked.split('|') : [];
  saving = true;
  syncSave();
  $('save').textContent = COPY.settings.saving;
  const r = await api('api/settings', {
    visibility: v.visibility,
    logging_character: picked ? { region, ruleset, name } : null,
    keep_addon_updated: v.keep,
  });
  saving = false;
  $('save').textContent = COPY.settings.save;
  if (!r.ok) { syncSave(); note('settings-note', 'bad', r.error.message); return; }
  note('settings-note', 'ok', visibilityChanged
    ? COPY.settings.savedVisibility(COPY.settings.visibilitySaved[v.visibility])
    : (keepChanged ? COPY.settings.savedKeep[v.keep ? 'on' : 'off'] : COPY.settings.saved));
  baseline = { visibility: v.visibility, character: picked, keep: v.keep };
  applySnapshot(r.data);
  syncSave();
});

// ---- chrome: footer, bars, title -------------------------------------

// updatedSince is when the window first showed "Updated to ..." while it
// was on screen; the line stays for UPDATED_MS from then.
let updatedSince = null;
function updatedShowing(s) {
  if (!s.updated_to) return false;
  if (updatedSince === null && document.visibilityState === 'visible') updatedSince = Date.now();
  return updatedSince !== null && Date.now() - updatedSince < UPDATED_MS;
}

function renderChrome(s) {
  const updated = updatedShowing(s);
  renderChip(s);
  region('nav-foot', $('nav-foot'), { v: s.app_version, u: s.update_staged, site: s.site_base_url, upd: updated ? s.updated_to : '' }, () => {
    // The version stays on screen after an update; only "just updated" is green.
    const left = $('foot-version');
    left.replaceChildren(COPY.footer.version(s.app_version));
    if (updated) left.append(COPY.footer.joint, h('span', { class: 'updated', text: COPY.footer.justUpdated }));
    $('foot-site').textContent = COPY.footer.site;
    $('foot-site').setAttribute('href', s.site_base_url);
    $('wordmark').setAttribute('href', s.site_base_url);
    $('update-bar').hidden = !s.update_staged || local.updateDismissed;
    $('update-text').textContent = s.update_staged ? COPY.footer.updateReady : '';
  });
}

// renderChip is the account chip at the right of the top bar (the site's character chip): the
// account and this PC under a green dot, or why nothing uploads.
function renderChip(s) {
  const down = local.pollFailed;
  region('chip', $('chip'), { paired: s.paired, who: s.account_label, pc: s.device_name, down }, (el) => {
    const tone = down ? 'bad' : (s.paired ? 'on' : 'off');
    const name = s.paired ? s.account_label : COPY.chip.notConnected;
    const sub = down ? COPY.chip.down : (s.paired ? s.device_name : COPY.chip.idle);
    el.replaceChildren(dot(tone), h('div', {},
      h('div', { class: 'nm' + (s.paired ? '' : ' off'), text: name, title: name }),
      h('div', { class: 'sub', text: sub })));
  });
}

// The first close of the window: the shell calls this before it hides
// the window, or sets __trayNotice when it had to destroy it.
window.trayNotice = (text) => {
  $('tray-bar-text').textContent = text || COPY.trayNotice;
  $('tray-bar').hidden = false;
};
$('tray-bar-dismiss').addEventListener('click', () => { $('tray-bar').hidden = true; });
$('tray-bar-dismiss').textContent = COPY.dismiss;
if (window.__trayNotice) window.trayNotice(window.__trayNotice);

// The labels that never change are written once, the page tabs with their door glyphs.
document.title = COPY.title;
// A select's chevron is the line family's, painted through a mask in the muted ink (styles.css .select).
document.documentElement.style.setProperty('--chevron', 'url("data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="' + SVG_NS + '" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  UI_ICONS['chevron-down'].body + '</svg>') + '")');
$('folders-title').textContent = COPY.status.folders;
$('folders-settings').replaceChildren(COPY.status.noInstallLink, icon('chevron-right', 14));
$('folders-settings').addEventListener('click', () => show('settings', true));
$('update-mark').append(icon('upgrade', 16));
$('reports-all').textContent = COPY.reports.all;
$('visibility-label').textContent = COPY.settings.visibility;
for (const o of $('visibility').options) o.textContent = COPY.settings.visibilityOptions[o.value];
$('folders-label').textContent = COPY.settings.folders;
$('character-label').textContent = COPY.settings.character;
$('keep-addon-label').textContent = COPY.settings.keepAddon;
$('keep-addon-help').textContent = COPY.settings.keepAddonHelp;
$('keep-addon-help').title = COPY.settings.keepAddonHelp;
$('character-help').textContent = COPY.settings.characterHelp;
$('character-help').title = COPY.settings.characterHelp;
$('save').textContent = COPY.settings.save;
$('add-folder').textContent = COPY.settings.addFolder;
$('first-check').textContent = COPY.checking;
$('update-dismiss').textContent = COPY.dismiss;
$('update-dismiss').addEventListener('click', () => { local.updateDismissed = true; $('update-bar').hidden = true; });

// ---- the poll --------------------------------------------------------

let wasPaired = null;

function applySnapshot(s) {
  const justPaired = wasPaired === false && s.paired;
  snap = s;
  wasPaired = s.paired;
  if (page === null) {
    // First paint: an unpaired companion opens on Device.
    $('first-check').hidden = true;
    $('pages').hidden = false;
    replay($('pages'), 'enter', ENTER_MS);
    show(s.paired ? 'status' : 'device', false);
  }
  renderChrome(s);
  renderStatus(s);
  renderReports(s);
  renderDevice(s);
  renderSettings(s);
  if (local.forgot && !s.paired) renderForgotten(s);
  if (justPaired) onConnected();
}

// Connecting is the one moment the companion changes pages for you:
// the Device page says so for four seconds, then Status shows the
// result. Away from the Device page, nothing moves.
function onConnected() {
  local.flash = true;
  local.flashDrawn = false;
  local.pairOpen = false;
  local.forgot = false;
  if (page === 'device') {
    renderDevice(snap);
    setTimeout(() => {
      local.flash = false;
      if (page === 'device') show('status', true);
      renderDevice(snap);
    }, FLASH_MS);
  } else {
    local.flash = false;
  }
}

async function refresh() {
  const r = await api('api/status');
  if (!r.ok) {
    showBar('poll-bar', COPY.localDown);
    $('first-check').hidden = true;
    // The cards keep the last numbers the companion sent, dimmed, under a
    // headline that says so.
    if (!local.pollFailed) {
      local.pollFailed = true;
      if (snap) { renderStatus(snap); renderReports(snap); renderChip(snap); }
    }
    return;
  }
  $('poll-bar').hidden = true;
  local.pollFailed = false;
  applySnapshot(r.data);
}

// If the first answer is slow the bar says so; there is no spinner on the page.
setTimeout(() => { if (!snap) { showBar('poll-bar', COPY.localDown); $('first-check').hidden = true; } }, SLOW_FIRST_POLL_MS);

// ---- native feel: no browser menu, no page zoom, nothing to drag -----

// The window is an app, not a web page: the browser's right-click menu,
// Ctrl-wheel and Ctrl-plus zoom and dragging a link or the seal are off.
// A text field or a selection keeps its menu so Copy and Paste still work.
document.addEventListener('contextmenu', (e) => {
  const t = e.target;
  const editable = t && t.closest && t.closest('input, select, textarea');
  if (!editable && !String(window.getSelection()).length) e.preventDefault();
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) e.preventDefault();
});
document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
document.addEventListener('dragstart', (e) => e.preventDefault());

refresh();
setInterval(refresh, POLL_MS);
