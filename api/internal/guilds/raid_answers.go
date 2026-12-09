// api/internal/guilds/raid_answers.go
//
// The sign-up answers in the words every surface shows them (shared.raid.answer.*): Going,
// Late, Bench, Maybe and Can't. Push, the sign-up confirmation and the calendar feed read them
// here, so no server line retypes an answer.
package guilds

import "github.com/jhunthrop/foreversixty/api/internal/copygen"

// answerWords is each sign-up state as the player answered it.
var answerWords = map[string]string{
	SignupIn:    copygen.SharedRaidAnswerGoing,
	SignupLate:  copygen.SharedRaidAnswerLate,
	SignupBench: copygen.SharedRaidAnswerBench,
	SignupMaybe: copygen.SharedRaidAnswerMaybe,
	SignupOut:   copygen.SharedRaidAnswerCant,
}
