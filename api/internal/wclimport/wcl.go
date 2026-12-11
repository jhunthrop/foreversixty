// Package wclimport seeds the site with Forever raid logs from Warcraft Logs. It reads a
// report through the WCL v1 API, writes it back out as the combat log text the client
// would have written (convert.go), and hands that text to the same whole-log parse an
// upload runs (importer.go), so every page reads an imported report exactly as it reads
// an uploaded one.
package wclimport

// The WCL v1 shapes the import reads. Only the fields the converter uses are decoded.

// Report is the body of /v1/report/fights/{code}.
type Report struct {
	Title        string  `json:"title"`
	Start        int64   `json:"start"`
	End          int64   `json:"end"`
	Zone         int64   `json:"zone"`
	Fights       []Fight `json:"fights"`
	Friendlies   []Actor `json:"friendlies"`
	Enemies      []Actor `json:"enemies"`
	FriendlyPets []Actor `json:"friendlyPets"`
	EnemyPets    []Actor `json:"enemyPets"`
}

// Fight is one fight of a report. Times are milliseconds from the report's start.
type Fight struct {
	ID        int64  `json:"id"`
	Boss      int64  `json:"boss"`
	StartTime int64  `json:"start_time"`
	EndTime   int64  `json:"end_time"`
	Name      string `json:"name"`
	Size      int64  `json:"size"`
	Kill      bool   `json:"kill"`
}

// Actor is one unit of the report: a player, an NPC or a pet.
type Actor struct {
	Name     string       `json:"name"`
	ID       int64        `json:"id"`
	GUID     int64        `json:"guid"`
	Type     string       `json:"type"`
	Server   string       `json:"server"`
	Region   string       `json:"region"`
	PetOwner int64        `json:"petOwner"`
	Fights   []ActorFight `json:"fights"`
}

// ActorFight names a fight an actor took part in, and how many of it there were.
type ActorFight struct {
	ID        int64 `json:"id"`
	Instances int64 `json:"instances"`
}

// Events is one page of /v1/report/events/{code}.
type Events struct {
	Events            []Event `json:"events"`
	NextPageTimestamp int64   `json:"nextPageTimestamp"`
}

// Ability is the spell an event names. Type is the spell school mask.
type Ability struct {
	Name string `json:"name"`
	GUID int64  `json:"guid"`
	Type int64  `json:"type"`
}

// InlineUnit is a unit an event names in full rather than by actor id: the environment
// (id -1) or a unit the report's actor lists leave out.
type InlineUnit struct {
	Name string `json:"name"`
	ID   int64  `json:"id"`
	GUID int64  `json:"guid"`
	Type string `json:"type"`
}

// Resource is one class resource on an event's advanced block.
type Resource struct {
	Amount int64 `json:"amount"`
	Max    int64 `json:"max"`
	Type   int64 `json:"type"`
	Cost   int64 `json:"cost"`
}

// Item is one gear slot of a combatantinfo event.
type Item struct {
	ID               int64   `json:"id"`
	ItemLevel        int64   `json:"itemLevel"`
	PermanentEnchant int64   `json:"permanentEnchant"`
	TemporaryEnchant int64   `json:"temporaryEnchant"`
	BonusIDs         []int64 `json:"bonusIDs"`
	Gems             []Gem   `json:"gems"`
}

// Gem is one socketed gem.
type Gem struct {
	ID int64 `json:"id"`
}

// Aura is one aura on a player at the pull.
type Aura struct {
	Source  int64 `json:"source"`
	Ability int64 `json:"ability"`
}

// Talent is one talent node of a combatantinfo event.
type Talent struct {
	ID     int64 `json:"id"`
	Rank   int64 `json:"rank"`
	NodeID int64 `json:"nodeID"`
}

// Event is one event of the events stream. Its fields are the union of every type's:
// each type reads only its own.
type Event struct {
	Timestamp        int64       `json:"timestamp"`
	Type             string      `json:"type"`
	SourceID         *int64      `json:"sourceID"`
	Source           *InlineUnit `json:"source"`
	SourceInstance   int64       `json:"sourceInstance"`
	SourceIsFriendly bool        `json:"sourceIsFriendly"`
	SourceMarker     int64       `json:"sourceMarker"`
	TargetID         *int64      `json:"targetID"`
	Target           *InlineUnit `json:"target"`
	TargetInstance   int64       `json:"targetInstance"`
	TargetIsFriendly bool        `json:"targetIsFriendly"`
	TargetMarker     int64       `json:"targetMarker"`
	Ability          Ability     `json:"ability"`
	ExtraAbility     *Ability    `json:"extraAbility"`

	HitType   int64 `json:"hitType"`
	Amount    int64 `json:"amount"`
	Overheal  int64 `json:"overheal"`
	Absorbed  int64 `json:"absorbed"`
	Blocked   int64 `json:"blocked"`
	Resisted  int64 `json:"resisted"`
	Overkill  int64 `json:"overkill"`
	Unmit     int64 `json:"unmitigatedAmount"`
	Tick      bool  `json:"tick"`
	IsAoE     bool  `json:"isAoE"`
	Stack     int64 `json:"stack"`
	Feign     bool  `json:"feign"`
	IsBuff    bool  `json:"isBuff"`
	Extra     int64 `json:"extraAttacks"`
	Attacker  int64 `json:"attackerID"`
	AttackerI int64 `json:"attackerInstance"`

	ResourceChange     int64 `json:"resourceChange"`
	ResourceChangeType int64 `json:"resourceChangeType"`
	MaxResourceAmount  int64 `json:"maxResourceAmount"`
	Waste              int64 `json:"waste"`

	// The advanced block: whose it is (1 the source, 2 the target), and its values.
	ResourceActor  int64      `json:"resourceActor"`
	ClassResources []Resource `json:"classResources"`
	HitPoints      int64      `json:"hitPoints"`
	MaxHitPoints   int64      `json:"maxHitPoints"`
	AttackPower    int64      `json:"attackPower"`
	SpellPower     int64      `json:"spellPower"`
	Armor          int64      `json:"armor"`
	Absorb         int64      `json:"absorb"`
	X              int64      `json:"x"`
	Y              int64      `json:"y"`
	Facing         int64      `json:"facing"`
	MapID          int64      `json:"mapID"`

	// combatantinfo.
	Faction    int64    `json:"faction"`
	SpecID     int64    `json:"specID"`
	Strength   int64    `json:"strength"`
	Agility    int64    `json:"agility"`
	Stamina    int64    `json:"stamina"`
	Intellect  int64    `json:"intellect"`
	Dodge      int64    `json:"dodge"`
	Parry      int64    `json:"parry"`
	Block      int64    `json:"block"`
	CritMelee  int64    `json:"critMelee"`
	CritRanged int64    `json:"critRanged"`
	CritSpell  int64    `json:"critSpell"`
	HasteMelee int64    `json:"hasteMelee"`
	HasteRange int64    `json:"hasteRanged"`
	HasteSpell int64    `json:"hasteSpell"`
	Gear       []Item   `json:"gear"`
	Auras      []Aura   `json:"auras"`
	TalentTree []Talent `json:"talentTree"`
}

// Ranking is one row of /v1/rankings/encounter/{id}.
type Ranking struct {
	ReportID string  `json:"reportID"`
	FightID  int64   `json:"fightID"`
	Name     string  `json:"name"`
	Total    float64 `json:"total"`
}

// Rankings is one page of /v1/rankings/encounter/{id}.
type Rankings struct {
	Page         int       `json:"page"`
	HasMorePages bool      `json:"hasMorePages"`
	Rankings     []Ranking `json:"rankings"`
}

// Zone is one zone of /v1/zones.
type Zone struct {
	ID         int64       `json:"id"`
	Name       string      `json:"name"`
	Encounters []Encounter `json:"encounters"`
}

// Encounter is one boss of a zone, by WCL's encounter id.
type Encounter struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}
