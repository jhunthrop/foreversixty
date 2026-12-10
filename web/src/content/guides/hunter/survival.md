---
title: Survival Hunter in Forever
classSlug: hunter
spec: survival
role: dps
build: 'FS1:1.60.1.71346:hunter:night-elf:5/005005201/500230230050222151:'
buildWhy: "Melee hunter: Lone Wolf, Predator's Edge and Lightning Reflexes"
recommendedRaces: [night-elf, orc]
styles:
  weave:
    build: 'FS1:1.60.1.71346:hunter:night-elf:0/00530501114/500230230050221051:'
    buildWhy: 'Weave: 0/20/31, no Strider Kick'
    statPriority: [Hit, Critical strike, Attack speed, Agility, Strength, Attack power, Intellect]
    priority:
      - { spell: 75, clause: 'Every shot, then step in', icon: ability_whirlwind }
      - { spell: 14266, clause: 'After each Auto Shot: step in, Raptor Strike, step out' }
      - { spell: 20904, clause: 'On the shared cooldown' }
      - { spell: 2643, clause: '2 or more targets' }
      - { spell: 13555, clause: 'When not on the target' }
      - { spell: 14287, clause: 'On cooldown' }
      - { spell: 14271, clause: 'After a dodge' }
      - { spell: 1299332, clause: 'When not ticking on the target' }
      - { spell: 14268, clause: 'With Windfury Totem up' }
alsoRecommendedRaces: [troll]
statPriority: [Hit, Critical strike, Agility, Intellect, Strength, Attack power, Attack speed]
description: 'How to play a melee Survival Hunter in Forever: talents, the Raptor Strike and Mongoose Bite priority, Lone Wolf, stats, consumables and race picks.'
updated: 2026-11-04
confidence: inferred
sources:
  - label: 'Blizzard, Class Deep Dives: Hunter and Druid'
    url: https://news.blizzard.com/en-us/article/24301515/world-of-warcraft-forever-class-deep-dives-hunter-and-druid
    kind: blizzard
  - label: 'Blizzard, Deep Dive panel recap'
    url: https://news.blizzard.com/en-us/article/24303313/world-of-warcraft-forever-deep-dive-panel-recap
    kind: blizzard
  - label: 'Warcraft Tavern, Hunter and Druid Deep Dive for WoW Forever'
    url: https://www.warcrafttavern.com/forever/news/powershifting-is-back-sort-of-hunter-druid-deep-dive-for-wow-forever/
    kind: community
  - label: 'Wowhead Forever, Mongoose Bite'
    url: https://www.wowhead.com/forever/spell=1495
    kind: community
  - label: 'Wowhead Forever, Counterattack'
    url: https://www.wowhead.com/forever/spell=19306
    kind: community
  - label: 'Forever Sixty, talent trees'
    url: https://foreversixty.gg/planner?class=hunter
    kind: datamined
  - label: 'Forever Sixty, spell values'
    url: https://foreversixty.gg/data/1.60.1.71346/spellconst/hunter.json
    kind: datamined
  - label: 'Forever Sixty, racial abilities'
    url: https://foreversixty.gg/data/1.60.1.71346/races.json
    kind: datamined
  - label: 'Forever Sixty, stat weights'
    url: https://foreversixty.gg/sim/weights
    kind: site
  - label: 'Forever Sixty, character planner'
    url: https://foreversixty.gg/planner
    kind: site
---

## Overview

### Strengths

- Lone Wolf's 15% damage on every attack, with no pet to keep alive
- Expose Prey opens Mongoose Bite off your own hits on a marked target, so it fires even on a boss that never swings at you
- Resourcefulness takes 60% off Raptor Strike, Mongoose Bite, Strider Kick, Wing Clip and your traps, so your mana goes a long way
- Rapid Fire speeds your melee swings

### Weaknesses

- You stand in melee with the rogues and warriors, so cleaves, frontal breaths and melee-range mechanics are yours to dodge
- Two weapons and a white hit cap well above a ranged hunter's make hit hard to fill

### In a raid

- **Role:** Melee DPS, with your pet dismissed
- **Brings:** Heart of the Lion (more stats and a flat attack power bonus for everyone near you) and Hunter's Mark on the boss
- **What the raid adds:** Forever's Strength of Earth Totem gives less Strength than Era's and Curse of Recklessness strips less armor, so a full raid lifts a Survival hunter less than it did in Era.

## Talents and builds

Thirty-three points in Survival take every melee damage talent, thirteen in Marksmanship take Careful Aim, Rapid Killing and Lone Wolf, and five in Beast Mastery take Deadly Aspects.

- **Lone Wolf** (1 point)
- **Expose Prey** (2 points)
- **Lacerating Strikes** (1 point)
- **Predator's Edge** (5 points)
- **Savage Strikes** (2 points)
- **Lightning Reflexes** (5 points)
- **Deadly Aspects** (5 points)
- **Resourcefulness** (2 points)

Careful Aim (5 points) turns Intellect into attack power and is the way to Lone Wolf. Lethal Attacks (5 points) is 5% crit on everything. Surefooted is 3% hit, Strider Kick is a third melee special, and Clever Traps and Survivalist's Discipline turn Immolation Trap into a damage button. Improved Tracking (5 points) is 5% damage against the creature type you track. Track covers Beasts, Demons, Dragonkin, Elementals, Giants, Humanoids and Undead, which takes in most raid bosses, so set it to the boss's type before the pull whenever Track covers it.

The build skips the Marksmanship shot talents: Mortal Shots is ranged only, Hawk Eye is range on a bow you never fire, and Efficiency's 15% comes on top of Resourcefulness's 60%, so it saves little. The same build is the raid build. Rapid Killing (2 points) sits on Lone Wolf's row, which Lethal Attacks and Careful Aim open, and takes two minutes off Rapid Fire, so a fight that runs past three minutes gets a second one. Its points come from Deterrence and Counterattack: behind a boss that is hitting the tank you never parry, so Counterattack never lights up, and Deterrence only answers a hit you are not taking.

## Rotation and priority

**Pet.** In a raid, dismiss your pet before the pull; Lone Wolf only works with no pet out.

**Aspect.** From 30 to 59 Beast is your only melee aspect: put it up and leave it up. At 60 Aspect of the Falcon gives the same melee attack power as Aspect of the Beast (10 more with Hawk's Ahn'Qiraj rank), and Deadly Aspects procs under either one, so Falcon is not a clear upgrade.

**Mana.** With Resourcefulness your mana holds through Raptor Strike on every swing and Immolation Trap on cooldown. Lacerate is the one melee attack it leaves at full price. Rapid Fire speeds your swings, so it is a melee cooldown for you.

**Windfury.** Wing Clip is only a filler while a Windfury Totem reaches you; in a group without a shaman, leave it alone.

**Threat.** Walk in behind the boss with the rogues once the tank has it; you sit on a fresh tank's heels in the opener. Disengage trims some threat on a 5 second cooldown, but it turns off your auto attack, so start swinging again the moment it lands. Feign Death drops all of your threat if it lands; check the message, because either can miss or be resisted. Feign Death is also your answer when something turns on you.

**Trash.** Survival has little cleave of its own. Explosive Trap under the pack is your AoE, and Engineering's explosives are the rest. Lay Freezing Trap before the pull.

## Weaving

Melee is the default. Weaving is a small gain at best, and only if you step in after every Auto Shot, take your swing and step back out, every time, and skip Strider Kick.

Each swing restarts the shot timer, so every visit costs you an Auto Shot, and the swings have to make that up. Weave on only some shots, or keep Strider Kick, and you do less than a melee hunter, so stay in melee. Moving interrupts Auto Shot, so take your steps right after the shot lands.

Aspect of the Falcon, Hunter's Mark up for Expose Prey, Rapid Fire on cooldown, Aimed Shot on the shared cooldown. Enchant the two-hander with Agility and the ranged weapon with Sniper Scope.

## Stat priority

Hit matters up to 9%, the cap for your special attacks against a raid boss; Surefooted gives you 3% of it, so you need 6% from gear, or 5% as a Dwarf. Your white swings have a much higher cap that you will not reach, and hit past the special cap still raises white damage. Crit pays off on your melee specials: Predator's Edge makes their crits hit for 230% of a normal hit instead of double, and every special crit keeps half your mana regeneration running through Resourcefulness. Savage Strikes adds 4% crit chance to those specials on top of what your gear gives. Lightning Reflexes raises Agility by 15%, and Intellect is attack power through Careful Aim.

## Best in slot

A strong leather piece often beats the mail you can get, so your list mixes both at 60. Survival dual-wields, and Predator's Edge's 50% off-hand bonus lifts the off hand to three quarters of a main-hand swing, so it is a real weapon: pick it for damage and speed, not just stats. The ranged slot is a stat stick.

## Enchants and consumables

Agility on gloves, boots and cloak, which Lightning Reflexes raises, and the best stats enchant on the chest, which lifts every stat you use. On bracers and both weapons the Strength, Intellect and Agility enchants are all attack power for you, Intellect through Careful Aim and Agility with crit on top, so take whichever adds the most attack power.

Forever's damage potions share the two-minute potion cooldown with mana potions. Survival's mana holds with Resourcefulness, so it drinks a Major Frenzy Potion on the pull instead. Keep Elixir of the Mongoose up, with Poached Sunscale Salmon.

## Races

Night Elf for the Alliance: Elune's Light's crit feeds Predator's Edge, so press it with Rapid Fire on the pull. Human's Ruthless is next, and Dwarf's 1% hit comes last even for a dual-wielder.

Orc and Troll are level for the Horde. Blood Fury goes on the pull with Rapid Fire and again at two and four minutes; Berserking stacks with Rapid Fire on your swings.

## Professions

Your raid set asks for Enchanting. Molten Heart of the Mountain and Frozen Heart of the Mountain are Enchanting trinkets that bind on pickup, so nobody can make them for you. Heartseeker, the blacksmith's dagger in your off hand, binds when equipped, so buy one and do not train Blacksmithing for it. Engineering gives Survival the AoE it lacks: grenades and explosives on trash. Skinning pays for your leveling.

## Leveling

### Levels 1 to 19

Train Heart of the Lion at level 1 and keep it up all the way to 60: 10% more stats and extra attack power (280 at 60) for everyone near you, and another 10% stats for you. Raptor Strike from level 1 is your main button, with new ranks at 8 and 16. Train Aspect of the Monkey and Serpent Sting at 4, Hunter's Mark at 6, Wing Clip at 12 and Mongoose Bite at 16, which lights up after you dodge.

At 10 your trainer starts the taming quests, which end by teaching Tame Beast. Tame a beast at your level, feed it to keep it happy, and train Mend Pet at 12.

Your first five points go into Improved Tracking, 1% damage per point against whatever you are tracking: Track Beasts from level 1, Track Humanoids at 10, Track Undead at 18. Savage Strikes at 15 and 16 adds 2% crit to your melee abilities per point, then Survivalist from 17 adds 2% health per point.

Take quest rewards over vendor gear, Agility first. Replace the starting weapon with the first slow two-handed quest reward you find, since Raptor Strike adds its damage on top of the weapon hit. Wear leather until 40. From 40 you can wear mail, but keep a leather piece whenever it is the better one.

### Levels 20 to 60

Keep a pet out while you level: Lone Wolf is the last point this build takes, at 60, and until then the pet holds aggro and adds damage. Even at 60, out in the world a pet adds a little more damage than Lone Wolf and takes the hits, so keep it out while you quest and farm. Lone Wolf pays off in a raid, where you get the raid buffs and your pet gets none: dismiss the pet before a raid pull and call it back afterwards.

Open with Hunter's Mark, send the pet, then walk in and queue Raptor Strike. Press Mongoose Bite whenever it lights up, and from 30 keep Lacerate on anything that will live long enough to bleed. Throw Immolation Trap under anything that will live long enough to burn, and Wing Clip a runner. Feign Death at 30 resets a bad pull.

Wear Aspect of the Monkey until 30: its dodges open Mongoose Bite. At 30 switch to Aspect of the Beast and keep it up. Aspect of the Cheetah at 20 is your run speed between quests, but it dazes you when you are hit, so never wear it into a fight. From 20 you can carry two weapons.

Talents after Survivalist:

- **25 to 29:** Predator's Edge.
- **30 to 39:** Strider Kick at 30, then Resourcefulness, Expose Prey, Survivalist's Discipline and Lightning Reflexes.
- **40 to 42:** Lacerating Strikes at 40, Lightning Reflexes full at 42.
- **43 to 57:** Deadly Aspects, then Lethal Attacks and Careful Aim.
- **58 to 60:** Rapid Killing at 58 and 59, Lone Wolf the last point at 60.

With a trap on every pull and Lacerate at full price your mana runs short, so at many levels you keep an older Raptor Strike rank on your bar: most of the hit is your weapon, so it does nearly what the new rank does for less mana, and the mana goes into traps and Lacerate. Drag the lower rank onto your bar from the spellbook. Horde races run drier than Alliance ones, so a Horde hunter goes a rank lower.

On a Horde character (Orc, Troll, Tauren, Windshaper Skyborne):

- **26 to 28:** rank 2.
- **29:** rank 3.
- **40 to 45:** rank 4.
- **46 and 47:** rank 3: the Immolation Trap rank you train at 46 costs more.
- **48 and 49:** rank 4.
- **50 and 51:** rank 5. A Windshaper Skyborne goes back to the newest at 51, a Tauren keeps rank 5 to 52.
- **56 to 59:** rank 5.

On an Alliance character (Human, Dwarf, Night Elf, High Order Skyborne):

- **26 and 27:** rank 3, and at 28 on a High Order Skyborne.
- **40:** rank 5. A Dwarf stays on rank 5 to 45, a High Order Skyborne at 41, 42 and 44, a Night Elf at 41; a Human takes the newest from 41.
- **46 and 47:** rank 4.
- **48:** rank 5, and a Dwarf or High Order Skyborne keeps it to 50, a Dwarf to 51.
- **56 to 59:** rank 5. A Human casts the newest to 58 and rank 5 at 59; a Night Elf casts the newest at 57 only.

Every other level, cast the newest rank.
