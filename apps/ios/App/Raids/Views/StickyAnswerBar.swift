import DesignSystem
import Models
import SwiftUI

/// The raid page's sticky answer bar (dark ledger ios-3): on the torn leather where the tab bar sits,
/// who the answer is for and the five answers for the character shown first. The sign-up card above
/// keeps every character's block, note and status line; this bar is the same answer, always in reach.
struct StickyAnswerBar: View {
    let controller: SignupController
    let facts: RaidFacts
    let currentKey: String?

    static let id = "raid-page"
    private static let tearAllowance: CGFloat = 12

    /// The character the bar answers for: the first verified one while sign-ups are open.
    static func character(facts: RaidFacts, currentKey: String?) -> RaidViewerCharacter? {
        guard facts.isSignable else { return nil }
        return facts.viewerCharacters(currentKey: currentKey).first(where: \.verified)
    }

    var body: some View {
        if let character = Self.character(facts: facts, currentKey: currentKey) {
            let key = character.characterKey
            VStack(alignment: .leading, spacing: FSSpace.space2) {
                // Who the answer is for, by the spec they raid as, with Change spec: said once on the page.
                HStack(alignment: .firstTextBaseline) {
                    Text(HomeFlowPresenter.you(character, answered: true))
                        .font(ScaledType.meta)
                        .foregroundStyle(FSColor.ledgerInk2)
                    Spacer(minLength: FSSpace.space2)
                    if SpecChangeLink.shows(character, controller: controller) { SpecChangeLink(controller: controller, key: key) }
                }
                SegmentsView(characterName: character.name, block: controller.block(key), enabled: controller.segmentsEnabled(key)) { state in
                    Task { await controller.press(key, state) }
                }
            }
            .padding(.horizontal, RaidPageLayout.gutter)
            .padding(.top, FSSpace.space3 + Self.tearAllowance)
            .padding(.bottom, FSSpace.space2)
            .background { TornLeather(.top).ignoresSafeArea(edges: .bottom) }
        }
    }
}
