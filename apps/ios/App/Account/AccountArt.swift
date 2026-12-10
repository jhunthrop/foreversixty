import DesignSystem
import SwiftUI

/// The toast at the top of F1.1: F1.4 and the 401 line in wipe red, a finished deletion neutral.
struct NoticeToast: View {
    let text: String
    /// A failure is wipe-red with the alert glyph; anything else is neutral with the check.
    var isFailure = true

    private var tint: Color { isFailure ? FSColor.wipe : FSColor.ledgerLineInset }

    var body: some View {
        HStack(alignment: .top, spacing: FSSpace.space3) {
            Image(systemName: isFailure ? "exclamationmark.circle" : "checkmark.circle")
                .foregroundStyle(isFailure ? FSColor.wipe : FSColor.ledgerMetalGilt)
            Text(text)
                .font(ScaledType.body)
                .foregroundStyle(FSColor.ledgerInk1)
                .frame(maxWidth: .infinity, alignment: .leading)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(FSSpace.space4)
        .background(FSColor.ledgerSurfacePanel, in: .rect(cornerRadius: FSRadius.legacyPanel))
        .overlay(RoundedRectangle(cornerRadius: FSRadius.legacyPanel).stroke(tint.opacity(0.45)))
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isStaticText)
    }
}
