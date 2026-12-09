import SwiftUI

/// The site's buttons in the dark ledger (ledger.css `.btn`): primary the oxblood enamel, secondary
/// and accent bronze, destructive blackened iron with the ember label, quiet bronze (the action
/// beside a primary), each a cream label in sentence case on the chamfered pewter frame. Full width
/// by default; `fullWidth: false` hugs the label. Pressed: the bevel inverts and the label sinks
/// 1 pt. Disabled: the metal dulls.
public struct BrandButtonStyle: ButtonStyle {
    public enum Kind: Sendable { case primary, secondary, accent, destructive, quiet }

    private static let horizontalPadding: CGFloat = 18

    private let kind: Kind
    private let height: CGFloat
    private let fullWidth: Bool

    @Environment(\.isEnabled) private var isEnabled

    public init(_ kind: Kind, height: CGFloat = 46, fullWidth: Bool = true) {
        self.kind = kind
        self.height = height
        self.fullWidth = fullWidth
    }

    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(ScaledType.button)
            .frame(maxWidth: fullWidth ? .infinity : nil, minHeight: height)
            .padding(.horizontal, Self.horizontalPadding)
            .ledgerButtonFace(ledgerKind, pressed: configuration.isPressed, enabled: isEnabled)
            .contentShape(.rect)
    }

    private var ledgerKind: LedgerButtonKind {
        switch kind {
        case .primary: .primary
        case .secondary, .accent, .quiet: .secondary
        case .destructive: .danger
        }
    }
}

/// The primary button at its label's width, 48 pt. One per screen at most.
public struct PrimaryButton: View {
    private let title: String
    private let action: () -> Void

    public init(title: String, action: @escaping () -> Void) {
        self.title = title
        self.action = action
    }

    public var body: some View {
        Button(title, action: action).buttonStyle(BrandButtonStyle(.primary, height: 48, fullWidth: false))
    }
}

/// The secondary button, 48 pt, at its label's width or the full width, with an optional
/// leading glyph.
public struct SecondaryButton: View {
    private let title: String
    private let systemImage: String?
    private let fullWidth: Bool
    private let action: () -> Void

    public init(title: String, systemImage: String? = nil, fullWidth: Bool = false, action: @escaping () -> Void) {
        self.title = title
        self.systemImage = systemImage
        self.fullWidth = fullWidth
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            HStack(spacing: FSSpace.space2) {
                if let systemImage { Image(systemName: systemImage).accessibilityHidden(true) }
                Text(title)
            }
        }
        .buttonStyle(BrandButtonStyle(.secondary, height: 48, fullWidth: fullWidth))
    }
}
