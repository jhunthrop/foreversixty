import DesignSystem
import SwiftUI
import UIKit

/// The bundled brand images from web/public (project.yml copies the `crests` and `faction`
/// folders and seal-400.png into the bundle), so none of them ever waits on the network.
enum BrandImages {
    static func crest(_ className: String?) -> UIImage? {
        className.flatMap { image("crests", $0.lowercased(), "webp") }
    }

    static func faction(_ slug: String) -> UIImage? { image("faction", slug, "webp") }

    static var seal: UIImage? { image(nil, "seal-400", "png") }

    private static func image(_ folder: String?, _ name: String, _ type: String) -> UIImage? {
        Bundle.main.url(forResource: name, withExtension: type, subdirectory: folder)
            .flatMap { UIImage(contentsOfFile: $0.path) }
    }
}

/// The circular ringed HD crest (spec §4.3, apps/shared/README.md "one crest language"): the
/// bundled crest clipped to a circle over the raised backing, a 2 pt ring in the class colour
/// at 60%, and its glow. Never a square class icon.
struct ClassCrest: View {
    let className: String?
    let size: CGFloat
    /// The flat system's crest (mobile redesign 3.4): the ring at 55%, no glow. The old screens
    /// keep the glow until they are restyled; then this becomes the only crest.
    var flat = false

    var body: some View {
        let color = ClassColor.of(className)
        ZStack {
            Circle().fill(FSColor.ledgerSurfacePanel)
            if let image = BrandImages.crest(className) {
                Image(uiImage: image).resizable().scaledToFill()
            }
        }
        .frame(width: size, height: size)
        .clipShape(.circle)
        .overlay(Circle().stroke(color.opacity(flat ? 0.55 : 0.6), lineWidth: FSStroke.crestRing))
        .shadow(color: flat ? .clear : color.opacity(0.35), radius: flat ? 0 : 7)
        .accessibilityHidden(true)
        .parityItem(.image)
    }
}

/// The Horde or Alliance mark; a dot in the faction colour for an unknown slug.
struct FactionMark: View {
    let faction: String
    var size: CGFloat = 24

    var body: some View {
        Group {
            if let image = BrandImages.faction(faction) {
                Image(uiImage: image).resizable().scaledToFit()
            } else {
                Circle().fill(GameColors.faction(faction))
            }
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}

/// A faction's name with its crest before it (owner 2026-12-08: every Alliance or Horde label shows
/// its crest). The one faction label: lines that name a faction draw it through `FactionFactsLine`.
struct FactionLabel: View {
    let faction: String
    var size: CGFloat = FactionLabel.mark

    static let mark: CGFloat = 16

    /// `Horde` or `Alliance` for the faction's slug.
    static func word(_ slug: String) -> String {
        slug.lowercased() == "horde" ? Copy.bisFactionHorde : Copy.bisFactionAlliance
    }

    var body: some View {
        HStack(spacing: FSSpace.space1) {
            FactionMark(faction: faction, size: size)
            Text(Self.word(faction))
        }
        .accessibilityElement(children: .combine)
    }
}

/// A facts line that names a faction, `38 members · [crest] Horde · US PvP`: the parts parted by
/// ` · `, the faction as its label with the crest; it wraps between parts, never inside one. The
/// caller sets the type and colour.
struct FactionFactsLine: View {
    let before: [String]
    let faction: String?
    var after: [String] = []

    static let separator = " · "

    var body: some View {
        WrapLayout(spacing: 0, lineSpacing: FSSpace.space1, centresLines: true) {
            ForEach(Array(parts.enumerated()), id: \.offset) { index, part in
                HStack(spacing: 0) {
                    if index > 0 { Text(Self.separator) }
                    switch part {
                    case let .text(text): Text(text)
                    case let .faction(slug): FactionLabel(faction: slug)
                    }
                }
                .lineLimit(1)
                .fixedSize()
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    private enum Part { case text(String), faction(String) }

    private var parts: [Part] {
        before.map(Part.text) + (faction.map { [Part.faction($0)] } ?? []) + after.map(Part.text)
    }
}

/// The LX seal.
struct Seal: View {
    let size: CGFloat

    var body: some View {
        Group {
            if let image = BrandImages.seal {
                Image(uiImage: image).resizable().scaledToFit()
            } else {
                Circle().stroke(FSColor.ledgerMetalGilt, lineWidth: 2)
            }
        }
        .frame(width: size, height: size)
        .accessibilityHidden(true)
    }
}
