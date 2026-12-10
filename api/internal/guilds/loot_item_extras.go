// api/internal/guilds/loot_item_extras.go
//
// The four facts of a drop that the generated boss table (raid_bosses_table.go, from the build's
// raid-bosses.json) does not carry, keyed by item id. Everything else about a drop (name, quality,
// item level, class, subclass, inventory type, its boss and raid) is the generated table's, so a
// drop has one source per field. These four stay here because the build's tracked files cannot
// give them for every drop: six of Onyxia's drops have no inventory slot, so neither the per-class
// item pools (data/builds/<build>/items/<class>.json, icon, slot and unique) nor classic-db's
// narrowed item_template (allowable_class, equippable items only) name them, and their icons are
// the client's Item.IconFileDataID through ManifestInterfaceData (wago.tools, build 1.60.1.70532).
// The Forever-new drops of build 1.60.1.71346 (Hyjal, the Barrow Deeps) come from the same files:
// icon, slot and unique from the per-class item pools (the icon from raw/wowhead/items.json when no
// pool carries it), and AllowableClass from item_template where it has the item, else anyClass:
// none of them is a class token, and armour type is a proficiency rule, not a class mask.
// loot_table_test.go keeps this map and the table in step: every table drop has a row here and
// every row here is a table drop, so a client build that adds a boss fails until its drops do.
package guilds

// lootItemExtra is a drop's Icon (the client's file name), Slot (the BiS slot of the per-class
// item pools, "" for a drop with no slot), AllowableClass (classic-db item_template's
// allowable_class, -1 for no restriction) and Unique (item_template's unique flag: a character
// holds one).
type lootItemExtra struct {
	Icon           string
	Slot           string
	AllowableClass int
	Unique         bool
}

// anyClass is AllowableClass for a drop every class may use.
const anyClass = -1

// lootItemExtras is every table drop's extra facts.
var lootItemExtras = map[int]lootItemExtra{
	15410: {Icon: "inv_misc_monsterscales_07", AllowableClass: anyClass},                                // Scale of Onyxia
	16900: {Icon: "inv_helmet_09", Slot: "head", AllowableClass: 1024},                                  // Stormrage Cover
	16908: {Icon: "inv_helmet_41", Slot: "head", AllowableClass: 8},                                     // Bloodfang Hood
	16914: {Icon: "inv_helmet_70", Slot: "head", AllowableClass: 128},                                   // Netherwind Crown
	16921: {Icon: "inv_helmet_24", Slot: "head", AllowableClass: 16},                                    // Halo of Transcendence
	16929: {Icon: "inv_helmet_08", Slot: "head", AllowableClass: 256},                                   // Nemesis Skullcap
	16939: {Icon: "inv_helmet_05", Slot: "head", AllowableClass: 4},                                     // Dragonstalker's Helm
	16947: {Icon: "inv_helmet_69", Slot: "head", AllowableClass: 64},                                    // Helmet of Ten Storms
	16955: {Icon: "inv_helmet_74", Slot: "head", AllowableClass: 2},                                     // Judgement Crown
	16963: {Icon: "inv_helmet_71", Slot: "head", AllowableClass: 1},                                     // Helm of Wrath
	17064: {Icon: "inv_misc_monsterscales_15", Slot: "trinket", AllowableClass: anyClass, Unique: true}, // Shard of the Scale
	17067: {Icon: "inv_misc_book_07", Slot: "off_hand", AllowableClass: anyClass},                       // Ancient Cornerstone Grimoire
	17068: {Icon: "inv_axe_09", Slot: "main_hand", AllowableClass: anyClass},                            // Deathbringer
	17075: {Icon: "inv_sword_18", Slot: "main_hand", AllowableClass: anyClass, Unique: true},            // Vis'kag the Bloodletter
	17078: {Icon: "inv_misc_cape_16", Slot: "back", AllowableClass: anyClass},                           // Sapphiron Drape
	17966: {Icon: "inv_misc_bag_22", AllowableClass: anyClass},                                          // Onyxia Hide Backpack
	18204: {Icon: "inv_misc_cape_07", Slot: "back", AllowableClass: anyClass, Unique: true},             // Eskhandar's Pelt
	18205: {Icon: "inv_belt_12", Slot: "neck", AllowableClass: anyClass, Unique: true},                  // Eskhandar's Collar
	18422: {Icon: "inv_misc_head_dragon_01", AllowableClass: anyClass},                                  // Head of Onyxia
	18423: {Icon: "inv_misc_head_dragon_01", AllowableClass: anyClass},                                  // Head of Onyxia
	// classic-db's full item_template gives the Sinew AllowableClass 4 (hunter); the build's
	// narrowed raw/classicdb/item_template.json keeps equippable items only.
	18705:  {Icon: "spell_holy_dispelmagic", AllowableClass: 4},                                            // Mature Black Dragon Sinew
	18813:  {Icon: "inv_jewelry_ring_13", Slot: "finger", AllowableClass: anyClass, Unique: true},          // Ring of Binding
	21108:  {Icon: "inv_misc_stonetablet_03", AllowableClass: anyClass},                                    // Draconic for Dummies
	278202: {Icon: "inv_polearm_2h_emeralddreamoutdoor_d_01", Slot: "main_hand", AllowableClass: anyClass}, // Dreampiercer
	278203: {Icon: "inv_pants_cloth_02", Slot: "legs", AllowableClass: anyClass},                           // Moonwoven Leggings
	278204: {Icon: "inv_belt_22", Slot: "waist", AllowableClass: anyClass},                                 // Wildkeeper's Cord
	278205: {Icon: "inv_gauntlets_26", Slot: "hands", AllowableClass: anyClass},                            // Longwatch Handguards
	278206: {Icon: "ability_creature_disease_04", Slot: "head", AllowableClass: anyClass},                  // Dreamcaller's Visage
	278207: {Icon: "inv_chest_plate11", Slot: "chest", AllowableClass: anyClass},                           // Ironoak Breastplate
	278208: {Icon: "spell_lifegivingseed", Slot: "trinket", AllowableClass: anyClass},                      // Seed of Eternity
	278209: {Icon: "inv_hand_1h_raidhyjalc60_d_01", Slot: "main_hand", AllowableClass: anyClass},           // Bandalar's Grasp
	278210: {Icon: "inv_bracer_07", Slot: "wrist", AllowableClass: anyClass},                               // Moonwake Bands
	278211: {Icon: "inv_boots_05", Slot: "feet", AllowableClass: anyClass},                                 // Grovewalker Treads
	278212: {Icon: "inv_shoulder_19", Slot: "shoulder", AllowableClass: anyClass},                          // Mantle of the Greatstag
	278213: {Icon: "inv_bracer_02", Slot: "wrist", AllowableClass: anyClass},                               // Stormroot Bindings
	278214: {Icon: "inv_boots_plate_02", Slot: "feet", AllowableClass: anyClass},                           // Rootbreaker Boots
	278215: {Icon: "inv_misc_cape_01", Slot: "back", AllowableClass: anyClass},                             // Drape of the Black Thorn
	278216: {Icon: "inv_shield_1h_raidhyjalc60_d_01", Slot: "off_hand", AllowableClass: anyClass},          // Bulwark of Lost Seasons
	278217: {Icon: "inv_axe_2h_raidhyjalc60_d_01", Slot: "main_hand", AllowableClass: anyClass},            // Wyr'raendor, the Rotcleaver
	278219: {Icon: "inv_bow_1h_raidhyjalc60_d_01", Slot: "ranged", AllowableClass: anyClass},               // Featherstorm Longbow
	278220: {Icon: "inv_hand_1h_raidbarrowc60_d_01", Slot: "main_hand", AllowableClass: anyClass},          // Stormwraith's Talon
	278221: {Icon: "inv_sword_1h_raidhyjalc60_d_01", Slot: "main_hand", AllowableClass: anyClass},          // Eventide Blade
	278226: {Icon: "inv_wand_1h_raidhyjalc60_d_01", Slot: "ranged", AllowableClass: anyClass},              // Wand of Forgotten Wails
	278227: {Icon: "inv_axe_1h_raidhyjalc60_d_01", Slot: "main_hand", AllowableClass: anyClass},            // Dreadmire Hatchet
	278228: {Icon: "inv_polearm_2h_raidhyjalc60_d_01", Slot: "main_hand", AllowableClass: anyClass},        // Halberd of Regret
	278229: {Icon: "inv_staff_2h_raidhyjalc60_d_01", Slot: "main_hand", AllowableClass: anyClass},          // Soulrip Staff
	278236: {Icon: "inv_chest_cloth_42", Slot: "chest", AllowableClass: anyClass},                          // Robe of Withered Boughs
	278237: {Icon: "inv_misc_bandana_01", Slot: "head", AllowableClass: anyClass},                          // Mask of Festering Madness
	278238: {Icon: "inv_boots_04", Slot: "feet", AllowableClass: anyClass},                                 // Thornrot Treads
	278239: {Icon: "inv_gauntlets_28", Slot: "hands", AllowableClass: anyClass},                            // Grips of Fading Life
	278240: {Icon: "inv_belt_35", Slot: "waist", AllowableClass: anyClass},                                 // Rootbound Girdle
	278247: {Icon: "inv_helmet_06", Slot: "head", AllowableClass: anyClass},                                // Hood of Twisted Renewal
	278248: {Icon: "inv_pants_09", Slot: "legs", AllowableClass: anyClass},                                 // Leggings of Forgotten Duty
	278250: {Icon: "inv_bracer_12", Slot: "wrist", AllowableClass: anyClass},                               // Sporebloom Bracers
	278251: {Icon: "inv_chest_chain_04", Slot: "chest", AllowableClass: anyClass},                          // Blightbark Hauberk
	278253: {Icon: "inv_boots_plate_05", Slot: "feet", AllowableClass: anyClass},                           // Fallen Grove Sabatons
	278270: {Icon: "inv_cape_cloth_raidwarlockhyjalc60_d_01", Slot: "back", AllowableClass: anyClass},      // Decayer's Drape
	278271: {Icon: "inv_jewelry_necklace_01", Slot: "neck", AllowableClass: anyClass},                      // Seed of Unreason
	278272: {Icon: "inv_belt_cloth_raidpriesthyjalc60_d_01", Slot: "waist", AllowableClass: anyClass},      // Belt of Restorative Gales
	278273: {Icon: "inv_helmet_17", Slot: "head", AllowableClass: anyClass},                                // Roostkeeper's Visage
	278275: {Icon: "inv_chest_chain_05", Slot: "chest", AllowableClass: anyClass},                          // Cuirass of the Broken Oath
	278277: {Icon: "inv_gauntlets_28", Slot: "hands", AllowableClass: anyClass},                            // Huntmaster's Gauntlets
	278278: {Icon: "inv_misc_book_02", Slot: "ranged", AllowableClass: anyClass},                           // Libram of the Wild Sky
	278280: {Icon: "inv_helmet_32", Slot: "head", AllowableClass: anyClass},                                // Tempestwing Circlet
	278294: {Icon: "inv_pants_08", Slot: "legs", AllowableClass: anyClass},                                 // Dusksong Dungarees
	278295: {Icon: "inv_belt_17", Slot: "waist", AllowableClass: anyClass},                                 // Girdle of Soothing Winds
	278296: {Icon: "inv_chest_plate14", Slot: "chest", AllowableClass: anyClass},                           // Aerieguard Breastplate
	278299: {Icon: "inv_shirt_17", Slot: "chest", AllowableClass: anyClass},                                // Robe of Veiled Stars
	278300: {Icon: "inv_bracer_08", Slot: "wrist", AllowableClass: anyClass},                               // Astral Bindings
	278301: {Icon: "inv_boots_cloth_14", Slot: "feet", AllowableClass: anyClass},                           // Phasewalkers
	278302: {Icon: "inv_helmet_04", Slot: "head", AllowableClass: anyClass},                                // Crown of the Crescent Hunt
	278303: {Icon: "inv_belt_plate_raidwarriorhyjalc60_d_01", Slot: "waist", AllowableClass: anyClass},     // Shattering Star Girdle
	278304: {Icon: "ability_druid_eclipse", Slot: "trinket", AllowableClass: anyClass},                     // Prism of Duality
	278305: {Icon: "inv_wand_1h_raidhyjalc60_d_01", Slot: "ranged", AllowableClass: anyClass},              // Wand of Pale Light
	278306: {Icon: "inv_boots_cloth_03", Slot: "feet", AllowableClass: anyClass},                           // Moonstep Slippers
	278307: {Icon: "inv_chest_cloth_14", Slot: "chest", AllowableClass: anyClass},                          // Starshaper Vestments
	278309: {Icon: "inv_pants_leather_01", Slot: "legs", AllowableClass: anyClass},                         // Starfall Leggings
	278310: {Icon: "inv_gauntlets_30", Slot: "hands", AllowableClass: anyClass},                            // Gauntlets of Lunar Resolve
	278311: {Icon: "inv_jewelry_ring_34", Slot: "finger", AllowableClass: anyClass},                        // Ring of Last Light
	278389: {Icon: "inv_pants_07", Slot: "legs", AllowableClass: anyClass},                                 // Wildweave Pants
	278390: {Icon: "inv_gauntlets_19", Slot: "hands", AllowableClass: anyClass},                            // Godhunter Grips
	278394: {Icon: "inv_shoulder_15", Slot: "shoulder", AllowableClass: anyClass},                          // Drake Root Pauldrons
	278405: {Icon: "spell_nature_crystalball", Slot: "off_hand", AllowableClass: anyClass},                 // Despair's End
	278412: {Icon: "inv_cape_plate_raidwarriorhyjalc60_d_01", Slot: "back", AllowableClass: anyClass},      // Cloak of the Unerring
	278413: {Icon: "inv_gauntlets_16", Slot: "hands", AllowableClass: anyClass},                            // Mirewoven Mitts
	278414: {Icon: "inv_pants_05", Slot: "legs", AllowableClass: anyClass},                                 // Miststalker Leggings
	278416: {Icon: "inv_belt_mail_raidshamanhyjalc60_d_01", Slot: "waist", AllowableClass: anyClass},       // Belt of Faded Steps
	278417: {Icon: "ability_mount_whitedirewolf", Slot: "head", AllowableClass: anyClass},                  // Helm of the Murkwatch
	278418: {Icon: "inv_gauntlets_29", Slot: "hands", AllowableClass: anyClass},                            // Suffocating Gauntlets
	278419: {Icon: "inv_elemental_primal_life", Slot: "trinket", AllowableClass: anyClass},                 // Old Gloomlurker Eye
	278420: {Icon: "inv_chest_cloth_39", Slot: "chest", AllowableClass: anyClass},                          // Robe of Unseen Whispers
	278421: {Icon: "inv_shoulder_12", Slot: "shoulder", AllowableClass: anyClass},                          // Spaulders of Lost Paths
	278422: {Icon: "inv_chest_plate07", Slot: "chest", AllowableClass: anyClass},                           // Gloomhide Chestguard
	278424: {Icon: "inv_belt_27", Slot: "waist", AllowableClass: anyClass},                                 // Girdle of the Drowned
	278425: {Icon: "inv_shoulder_22", Slot: "shoulder", AllowableClass: anyClass},                          // Patient Terror Pauldrons
	278426: {Icon: "inv_jewelry_ring_08", Slot: "finger", AllowableClass: anyClass},                        // Gloomrunner's Ring
	278428: {Icon: "inv_belt_cloth_raidmagehyjalc60_d_01", Slot: "waist", AllowableClass: anyClass},        // Cincture of Possession
	278429: {Icon: "inv_chest_leather_06", Slot: "chest", AllowableClass: anyClass},                        // Dreambound Husk
	278431: {Icon: "inv_shoulder_14", Slot: "shoulder", AllowableClass: anyClass},                          // Pauldrons of the Hollow God
	278432: {Icon: "inv_helmet_13", Slot: "head", AllowableClass: anyClass},                                // Helm of the Empty Vessel
	278434: {Icon: "inv_bracer_cloth_raidpriesthyjalc60_d_01", Slot: "wrist", AllowableClass: anyClass},    // Specterskin Bracers
	278435: {Icon: "inv_bracer_leather_raidroguehyjalc60_d_01", Slot: "wrist", AllowableClass: anyClass},   // Bands of the Abyss
	278436: {Icon: "inv_pants_03", Slot: "legs", AllowableClass: anyClass},                                 // Leggings of Borrowed Flesh
	278439: {Icon: "inv_boots_plate_09", Slot: "feet", AllowableClass: anyClass},                           // Monolith Sabatons
	278442: {Icon: "inv_shoulder_01", Slot: "shoulder", AllowableClass: anyClass},                          // Sunken Spaulders
	278443: {Icon: "inv_pants_mail_06", Slot: "legs", AllowableClass: anyClass},                            // Leggings of Ancient Council
	278445: {Icon: "inv_bracer_19", Slot: "wrist", AllowableClass: anyClass},                               // Vambraces of Bound Spirit
	278449: {Icon: "inv_chest_leather_03", Slot: "chest", AllowableClass: anyClass},                        // Tunic of the Restless
	278450: {Icon: "inv_helmet_56", Slot: "head", AllowableClass: anyClass},                                // Phantomspeaker Mask
	278453: {Icon: "inv_jewelry_necklace_04", Slot: "neck", AllowableClass: anyClass},                      // Whisperchain Amulet
	278456: {Icon: "inv_boots_cloth_04", Slot: "feet", AllowableClass: anyClass},                           // Rootbinder's Boots
	278464: {Icon: "inv_gauntlets_21", Slot: "hands", AllowableClass: anyClass},                            // Gloves of Bitter Service
	278473: {Icon: "inv_bracer_mail_raidhunterhyjalc60_d_01", Slot: "wrist", AllowableClass: anyClass},     // Sky-Shorn Bracers
	278474: {Icon: "inv_pants_plate_03", Slot: "legs", AllowableClass: anyClass},                           // Legplates of Mourning
	278475: {Icon: "inv_jewelry_necklace_12", Slot: "neck", AllowableClass: anyClass},                      // Gorget of Remorse
	278477: {Icon: "inv_staff_2h_raidhyjalc60_d_01", Slot: "main_hand", AllowableClass: anyClass},          // Sorlandris, Branch of a Thousand Shapes
	278496: {Icon: "inv_gauntlets_30", Slot: "hands", AllowableClass: anyClass},                            // Starbreaker Gauntlets
	278503: {Icon: "inv_boots_cloth_15", Slot: "feet", AllowableClass: anyClass},                           // Boots of Hidden Tracks
	278504: {Icon: "spell_shadow_evileye", Slot: "neck", AllowableClass: anyClass},                         // Gharalis' Nightmare
	278508: {Icon: "inv_gauntlets_23", Slot: "hands", AllowableClass: anyClass},                            // Last Seer's Handwraps
	278509: {Icon: "inv_chest_leather_02", Slot: "chest", AllowableClass: anyClass},                        // Vest of the Lightless Sky
	278510: {Icon: "inv_gauntlets_09", Slot: "hands", AllowableClass: anyClass},                            // Thunderwake Handguards
	278511: {Icon: "inv_pants_06", Slot: "legs", AllowableClass: anyClass},                                 // Kaldorei Resistance Leggings
	278513: {Icon: "inv_belt_33", Slot: "waist", AllowableClass: anyClass},                                 // Belt of Fallen Kingdoms
	278514: {Icon: "inv_cape_mail_raidshamanhyjalc60_d_01", Slot: "back", AllowableClass: anyClass},        // Shroud of Bygone Thrones
	278519: {Icon: "inv_jewelry_ring_56", Slot: "finger", AllowableClass: anyClass},                        // Votive Ring
	278524: {Icon: "inv_helmet_43", Slot: "head", AllowableClass: anyClass},                                // Moon Guard Warhelm
	278545: {Icon: "inv_bracer_03", Slot: "wrist", AllowableClass: anyClass},                               // Dawnbloom Bracers
	278546: {Icon: "inv_jewelry_necklace_16", Slot: "neck", AllowableClass: anyClass},                      // Shockseed Amulet
	278547: {Icon: "inv_jewelry_ring_28", Slot: "finger", AllowableClass: anyClass},                        // Nighthunt Signet
	278555: {Icon: "8095489", Slot: "main_hand", AllowableClass: anyClass},                                 // Deepscar Knucklebreaker
	278607: {Icon: "inv_shoulder_05", Slot: "shoulder", AllowableClass: anyClass},                          // Auroral Epaulets
	278611: {Icon: "inv_pants_mail_15", Slot: "legs", AllowableClass: anyClass},                            // Legguards of Bitter Cold
	278614: {Icon: "inv_polearm_2h_raidbarrowc60_d_01", Slot: "main_hand", AllowableClass: anyClass},       // Strataspike
	278615: {Icon: "inv_helmet_27", Slot: "head", AllowableClass: anyClass},                                // Crown of the Hollow Queen
	278616: {Icon: "inv_belt_03", Slot: "waist", AllowableClass: anyClass},                                 // Winterhide Cinch
	278656: {Icon: "inv_boots_cloth_16", Slot: "feet", AllowableClass: anyClass},                           // Snowrunners
	278657: {Icon: "inv_misc_desecrated_platebracer", Slot: "wrist", AllowableClass: anyClass},             // Deepwell Armguards
	278658: {Icon: "inv_shield_1h_raidbarrowc60_d_01", Slot: "off_hand", AllowableClass: anyClass},         // Crystalline Rampart
	278662: {Icon: "inv_chest_cloth_12", Slot: "chest", AllowableClass: anyClass},                          // Garb of Endless Gleam
	278663: {Icon: "inv_pants_leather_21", Slot: "legs", AllowableClass: anyClass},                         // Cabochon-Stitched Leggings
	278666: {Icon: "inv_bow_1h_raidbarrowc60_d_01", Slot: "ranged", AllowableClass: anyClass},              // Crystalstring Hornbow
	278668: {Icon: "inv_misc_monsterclaw_03", Slot: "main_hand", AllowableClass: anyClass},                 // The Tangleclaw
	278669: {Icon: "inv_axe_2h_raidbarrowc60_d_01", Slot: "main_hand", AllowableClass: anyClass},           // Blackmaw Chopper
	278914: {Icon: "inv_helmet_14", Slot: "head", AllowableClass: anyClass},                                // Crystalheart Skullcap
	278918: {Icon: "inv_gauntlets_17", Slot: "hands", AllowableClass: anyClass},                            // Gemcutter's Grips
	278919: {Icon: "inv_boots_chain_05", Slot: "feet", AllowableClass: anyClass},                           // Pulsewalker Boots
	278921: {Icon: "inv_jewelry_ring_09", Slot: "finger", AllowableClass: anyClass},                        // Ring of Violet Diamonds
	278947: {Icon: "inv_gauntlets_07", Slot: "hands", AllowableClass: anyClass},                            // Hands of the Ancestors
	278958: {Icon: "inv_pants_14", Slot: "legs", AllowableClass: anyClass},                                 // Greatbear Legguards
	278960: {Icon: "inv_helmet_20", Slot: "head", AllowableClass: anyClass},                                // Crown of the Blackmaw
	278961: {Icon: "inv_boots_plate_04", Slot: "feet", AllowableClass: anyClass},                           // Earthshaker Sabatons
	278962: {Icon: "inv_cape_mail_raidhunterhyjalc60_d_01", Slot: "back", AllowableClass: anyClass},        // Omenfur Pelt
	278963: {Icon: "inv_relics_totemofrebirth", Slot: "ranged", AllowableClass: anyClass},                  // Totem of Elders
	279484: {Icon: "inv_helmet_38", Slot: "head", AllowableClass: anyClass},                                // Shawl of the Seventh Vision
	279485: {Icon: "inv_gauntlets_70", Slot: "hands", AllowableClass: anyClass},                            // Gloves of Unbound Thought
	279486: {Icon: "inv_chest_plate13", Slot: "chest", AllowableClass: anyClass},                           // Dynastic Breastplate
	279491: {Icon: "inv_belt_10", Slot: "waist", AllowableClass: anyClass},                                 // Stagspeaker Sash
	279492: {Icon: "inv_boots_01", Slot: "feet", AllowableClass: anyClass},                                 // Boots of Gentle Rain
	279493: {Icon: "inv_gauntlets_32", Slot: "hands", AllowableClass: anyClass},                            // Chillhowl's Dominion
	279494: {Icon: "inv_bracer_04", Slot: "wrist", AllowableClass: anyClass},                               // Vambraces of Echoing Stone
	279497: {Icon: "inv_belt_24", Slot: "waist", AllowableClass: anyClass},                                 // Warbelt of the Wildlord
	280206: {Icon: "inv_mace_2h_raidbarrowc60_d_01", Slot: "main_hand", AllowableClass: anyClass},          // Abysswalker Greathammer
	280213: {Icon: "inv_jewelry_ring_45", Slot: "finger", AllowableClass: anyClass},                        // Darkened Apotheosis Signet
}
