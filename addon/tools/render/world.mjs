// addon/tools/render/world.mjs
// Writes .cache/world.json beside this file: what the stand-in client (lib/world.lua) answers about
// items and spells, read from the data build the addon's Data.lua was generated from
// (data/builds/<build>/items/*.json, spells.json, spellicons.json): an item's name, quality, icon,
// slot, levels and stats; a spell's name and icon. Run by run.sh before the dumps.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '../../..');
const dataLua = readFileSync(join(ROOT, 'addon/ForeverSixty/Data.lua'), 'utf8');
const build = /^\s*build = "([^"]+)"/m.exec(dataLua)?.[1];
if (!build) throw new Error('Data.lua names no build');
const dir = join(ROOT, 'data/builds', build);

const items = {};
for (const file of readdirSync(join(dir, 'items'))) {
  for (const item of JSON.parse(readFileSync(join(dir, 'items', file), 'utf8')).items) {
    items[item.id] ??= {
      name: item.name,
      quality: item.quality,
      icon: item.icon,
      slot: item.slot,
      level: item.item_level,
      minLevel: item.required_level,
      armor: item.armor,
      dps: item.dps,
      stats: item.stats,
      armorType: item.armor_type,
      bind: item.bonding,
      classId: item.class_id,
      subclassId: item.subclass_id,
      inventoryType: item.inventory_type,
    };
  }
}
const icons = JSON.parse(readFileSync(join(dir, 'spellicons.json'), 'utf8'));
const spells = {};
for (const spell of JSON.parse(readFileSync(join(dir, 'spells.json'), 'utf8'))) {
  if (icons[spell.id]) spells[spell.id] = { name: spell.name, icon: icons[spell.id] };
}
mkdirSync(join(HERE, '.cache'), { recursive: true });
writeFileSync(join(HERE, '.cache/world.json'), JSON.stringify({ build, items, spells }));
console.log(`world: build ${build}, ${Object.keys(items).length} items, ${Object.keys(spells).length} spells`);
