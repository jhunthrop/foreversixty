// The copy and the page models the account mocks render (ws_account.py; the page is web/src/components/account/AccountPage.svelte):
//   node design/mocks/account_facts.mjs [out.json]  ->  design/mocks/data/account-facts.json (or out.json)
// Bundles the TypeScript modules themselves with esbuild (web/node_modules), never retyped: lib/account/account-page-copy.ts,
// character-list-copy.ts, devices-copy.ts, signin-copy.ts, discord-link-copy.ts, notifications-copy.ts, delete-confirm.ts (the
// delete dialog's confirm word), lib/guild/copy.ts guildConsentCopy, lib/guild/claim-handoff.ts; the models characterDescriptor,
// mainCharacter, deviceStatusLine, blockState and stateTagFor (notifications.ts).
// Every state's account is a fixture (web/tests/e2e/fixtures/home/me-34.json Felsnap, me-60.json Thandrel, me-new.json) with
// the guild and Discord fields of that state set here: DERIVED, marked per state below. The clock is pinned to
// 2026-11-08T10:00Z and the zone to UTC, so every date and "ago" is reproducible.
// CI's parity job has no src/data/generated: the generatedFallback plugin (as setup_facts.mjs) answers from src/fixtures/planner.
import { createRequire } from "node:module";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";

const WEB = new URL("../../web/", import.meta.url).pathname;
const require = createRequire(join(WEB, "package.json"));
const esbuild = require("esbuild");
const OUT = process.argv[2] ? pathToFileURL(process.argv[2]) : new URL("./data/account-facts.json", import.meta.url);
const src = (p) => JSON.stringify(WEB + p);

const entry = `
import { accountPageCopy } from ${src("src/lib/account/account-page-copy.ts")};
import { characterListCopy } from ${src("src/lib/account/character-list-copy.ts")};
import { devicesCopy, pairingEntryLabel } from ${src("src/lib/account/devices-copy.ts")};
import { accountSignInCopy } from ${src("src/lib/account/signin-copy.ts")};
import { discordLinkCopy } from ${src("src/lib/account/discord-link-copy.ts")};
import { notificationsCopy } from ${src("src/lib/account/notifications-copy.ts")};
import { blockState, stateTagFor } from ${src("src/lib/account/notifications.ts")};
import { guildConsentCopy } from ${src("src/lib/guild/copy.ts")};
import { claimHandoffCopy } from ${src("src/lib/guild/claim-handoff.ts")};
import { characterDescriptor } from ${src("src/lib/account/character-descriptor.ts")};
import { mainCharacter } from ${src("src/lib/account/main-character.ts")};
import { deviceStatusLine } from ${src("src/lib/reports/device-status.ts")};
import { ACCOUNT_FAILED } from ${src("src/lib/account/api.ts")};
import { confirmWordFor } from ${src("src/lib/account/delete-confirm.ts")};
import { myReportsCopy } from ${src("src/lib/reports/my-reports-copy.ts")};
import { uiCopy } from ${src("src/lib/ui/copy.ts")};
import me34 from ${src("tests/e2e/fixtures/home/me-34.json")};
import me60 from ${src("tests/e2e/fixtures/home/me-60.json")};
import meNew from ${src("tests/e2e/fixtures/home/me-new.json")};
import devicesFixture from ${src("tests/e2e/fixtures/setup/devices.json")};

const NOW = new Date('2026-11-08T10:00:00Z');
const strip = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'function' ? '[fn]' : v)));
const days = (n) => new Date(NOW.getTime() + n * 86400e3).toISOString();

// ---------------------------------------------------------------- the accounts, one per state (DERIVED from the fixtures)
const felsnap = me34.characters[0];
// Two more characters for the several-characters state: a Battle.net alt with no gear yet, and an addon-only alt (DERIVED).
const brisa = { key: 'us-normal-brisa', region: 'us', ruleset: 'normal', name: 'Brisa', class: 'Druid', realm: felsnap.realm, level: 19, faction: 'alliance', race: 'Night Elf', source: 'bnet' };
const korrin = { key: 'us-normal-korrin', region: 'us', ruleset: 'normal', name: 'Korrin', class: 'Priest', realm: felsnap.realm, level: 27, faction: 'alliance', race: 'Dwarf', spec: 'Holy', source: 'export',
  build: { source: 'addon', captured_at: days(-0.2), level: 27 } };
const olympus = me60.guilds[0];
const discordOff = { notifications: { connect: true, discord: null }, discord_link_available: true, discord_link: null };
const discordOn = { notifications: { connect: true, discord: { channel_id: '1183920045519', source: 'connected', guild_id: '7712', name: 'Forever Sixty', events: { sim_finished: true, upload_parsed: true, upload_private: false }, disabled_reason: null, last_error: null, failures: 0 } },
  discord_link_available: true, discord_link: { display_name: 'thandrel' } };
const base34 = { ...me34, ...discordOff };
const base60 = { ...me60, ...discordOff };
const ACCOUNTS = {
  // Felsnap, Battle.net, no device, Discord not linked.
  free: base34,
  // No character yet (me-new), signed in with Battle.net.
  new: { ...meNew, ...discordOff },
  // Felsnap plus two alts: Battle.net and addon characters, Felsnap the chosen main; three devices.
  several: { ...base34, characters: [felsnap, brisa, korrin], main_character_key: felsnap.key },
  // Thandrel, an officer of Olympus XXVII sharing gear; Discord linked, a channel connected.
  linked: { ...base60, ...discordOn, guilds: [{ ...olympus, consent: 'gear', can: ['approve', 'remove', 'settings', 'award'] }] },
  // An officer whose own claim on the guild waits for a second officer, and a member (not verified) of a second guild.
  claim: { ...base60, guilds: [
    { ...olympus, rank: 'Officer', consent: 'gear', verified: true, verified_count: 18, can: ['approve'], claim: { state: 'pending', yours: false, pending_yours: true, holder_name: null } },
    { id: 7, region: 'us', ruleset: 'normal', name: 'Pinefeather Lodge', slug: 'pinefeather-lodge', rank: 'Member', consent: 'roster', verified: false, verified_count: 4, faction: 'alliance', can: [] }] },
};
const DEVICES = {
  none: [],
  one: devicesFixture,
  several: [...devicesFixture, { id: 'd2', name: 'STEAMDECK', platform: 'linux/amd64', kind: 'companion', created_at: days(-20), last_seen_at: days(-2) },
    { id: 'd3', name: 'MacBook Air', platform: 'darwin/arm64', kind: 'companion', created_at: days(-1), last_seen_at: null }],
};
const view = (me, key) => {
  const main = mainCharacter(me.characters, me.main_character_key);
  return {
    key,
    battletag: me.user.battletag,
    // The delete dialog's field label: what this account types to confirm (its BattleTag, or "delete").
    deleteConfirm: accountPageCopy.deleteDialog.confirmLabel(confirmWordFor(me.user.battletag)),
    deleteWord: confirmWordFor(me.user.battletag),
    characters: me.characters.map((c) => ({ name: c.name, cls: (c.class ?? '').toLowerCase(), descriptor: characterDescriptor(c), guild: c.guild?.name ?? null,
      main: main?.key === c.key, source: c.build ? c.build.source : null, level: c.level ?? null,
      itemLevel: c.item_level === undefined ? null : characterListCopy.itemLevel(c.item_level) })),
    imported: me.bnet_imported_at ? characterListCopy.updatedFrom(me.bnet_imported_at, NOW) : null,
    guilds: me.guilds.map((g) => ({ name: g.name, rank: g.rank ?? null, consent: g.consent ?? 'gear', verified: g.verified !== false, faction: g.faction ?? null,
      can: g.can ?? [], claimLine: g.claim?.pending_yours === true ? claimHandoffCopy.claimPendingYours(g.name) : null,
      leaveLine: guildConsentCopy.leaveConfirmLine(g.name, me.characters.filter((c) => c.guild?.id === g.id).length || 1),
      leaveOfficer: (g.can ?? []).some((w) => ['approve', 'award', 'settings'].includes(w)) ? guildConsentCopy.leaveLosesOfficer(g.name) : null })),
    discord: { state: blockState(me).state, link: me.discord_link ?? null, tag: stateTagFor(me) },
    signedInBanner: main ? accountPageCopy.signedInBanner(main.name) : accountPageCopy.signedInBannerEmpty(me.user.battletag, true),
  };
};
const accounts = Object.fromEntries(Object.entries(ACCOUNTS).map(([k, me]) => [k, view(me, k)]));
const devices = Object.fromEntries(Object.entries(DEVICES).map(([k, list]) => [k, { lines: list.map((d) => deviceStatusLine(d, NOW)), names: list.map((d) => d.name),
  entry: pairingEntryLabel(list.length, accountPageCopy.pairADevice), revoke: list.map((d) => devicesCopy.revokeQuestion(d.name)),
  companions: list.filter((d) => d.kind === 'companion').length }]));

export default {
  now: NOW.toISOString(),
  account: strip(accountPageCopy), characters_copy: strip(characterListCopy), devices_copy: strip(devicesCopy), signin: accountSignInCopy,
  discord_link: strip(discordLinkCopy), notifications: strip(notificationsCopy), claim: strip(claimHandoffCopy),
  consent: strip(guildConsentCopy), account_failed: ACCOUNT_FAILED, my_reports: myReportsCopy, retry: uiCopy.retry,
  accounts, devices,
  // The /v1/me and /v1/devices bodies themselves, so a parity spec serves the build exactly what the mocks drew.
  raw_accounts: ACCOUNTS, raw_devices: DEVICES,
};`;
const generatedFallback = {
  name: "generated-fallback",
  setup(b) {
    b.onResolve({ filter: /data\/generated\/[^/]+\.json$/ }, (args) => {
      const wanted = join(args.resolveDir, args.path);
      if (existsSync(wanted)) return { path: wanted };
      return { path: join(WEB, "src/fixtures/planner", basename(args.path)) };
    });
  },
};
const dir = mkdtempSync(join(tmpdir(), "account-facts-"));
const outfile = join(dir, "facts.mjs");
await esbuild.build({ stdin: { contents: entry, resolveDir: WEB, loader: "ts" }, bundle: true, platform: "node", format: "esm",
  outfile, logLevel: "error", define: { "import.meta.env": "{}" }, loader: { ".json": "json", ".svelte": "empty" }, plugins: [generatedFallback] });
const facts = (await import(pathToFileURL(outfile).href)).default;
writeFileSync(OUT, JSON.stringify(facts, null, 1) + "\n");
console.log(OUT.pathname);
