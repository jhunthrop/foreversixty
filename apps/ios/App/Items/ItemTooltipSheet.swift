import DesignSystem
import DesignTokens
import SwiftUI

/// The item tooltip as a sheet (spec F2.6): opens at the medium detent, grows to large. It reads
/// only the build's static files, cached per build, so it needs no API request.
struct ItemTooltipSheet: View {
    let request: ItemTooltipRequest
    let catalog: ItemCatalog
    /// Lane F12: `More about this item`, which pushes the item page; nil while search is off.
    var moreAbout: (() -> Void)?

    @State private var phase: Phase = .loading

    enum Phase: Equatable {
        case loading
        case loaded(ItemTooltipModel)
        case failed
    }

    var body: some View {
        ItemTooltipContent(request: request, phase: phase, retry: { Task { await load() } }, moreAbout: moreAbout)
            .presentationDetents([.medium, .large])
            .presentationDragIndicator(.visible)
            .presentationBackground(FSColor.ledgerSurfacePanel)
            .task { await load() }
    }

    private func load() async {
        phase = .loading
        do {
            let sources = try await catalog.sources(for: request)
            phase = .loaded(.build(request, sources: sources))
        } catch {
            phase = .failed
        }
    }
}

/// The sheet's body, pure over its phase so the snapshot tests render it directly.
struct ItemTooltipContent: View {
    let request: ItemTooltipRequest
    let phase: ItemTooltipSheet.Phase
    var retry: () -> Void = {}
    var moreAbout: (() -> Void)?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                switch phase {
                case .loading:
                    header(look: request.fallback, meta: ItemQuality(value: request.fallback.quality).name)
                    Text(Copy.itemsLoading).font(ScaledType.meta).foregroundStyle(FSColor.ledgerInk2)
                case let .loaded(model):
                    // The panel opens with the name, as the game's tooltip does; the header does not repeat it.
                    header(look: model.look, meta: model.headerMeta, showsName: false)
                    ItemTooltipPanel(model: model)
                    sourceSection(model)
                    nextBest(model)
                    if let footer = model.pickFooter {
                        Text(footer).font(ScaledType.meta).foregroundStyle(FSColor.ledgerInk2)
                    }
                    if let moreAbout { moreAboutRow(moreAbout) }
                case .failed:
                    header(look: request.fallback, meta: ItemQuality(value: request.fallback.quality).name)
                    Text(Copy.itemsFailed).font(ScaledType.body).foregroundStyle(FSColor.wipe)
                        .accessibilityAddTraits(.isStaticText)
                    SecondaryButton(title: Copy.commonTryAgain, action: retry)
                }
            }
            .padding(.horizontal, 16)
            .padding(.top, 24)
            .padding(.bottom, 32)
        }
        .background(FSColor.ledgerSurfacePanel)
    }

    private func header(look: HomeItemLook, meta: String, showsName: Bool = true) -> some View {
        HStack(alignment: showsName ? .top : .center, spacing: 12) {
            ItemIconView(icon: look.icon, quality: look.quality, build: request.build, size: 56)
            VStack(alignment: .leading, spacing: 2) {
                if showsName {
                    Text(look.name ?? Copy.itemsNotInData)
                        .font(ScaledType.sec)
                        .foregroundStyle(ItemQuality(value: look.quality).text)
                        .fixedSize(horizontal: false, vertical: true)
                }
                Text(meta).font(ScaledType.meta).foregroundStyle(FSColor.ledgerInk2)
            }
        }
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
    }

    /// Lane F12: the row that pushes the item page (spec §3.1).
    private func moreAboutRow(_ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack {
                Text(Copy.itemPageMoreAbout).font(ScaledType.bodyStrong).foregroundStyle(FSColor.ledgerMetalGilt)
                Spacer()
                Image(systemName: "chevron.right").font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(FSColor.ledgerInk2).accessibilityHidden(true)
            }
            .padding(.horizontal, 14)
            .frame(maxWidth: .infinity, minHeight: 44)
            .contentShape(.rect)
        }
        .buttonStyle(RowPressStyle())
        .quietCard()
    }

    @ViewBuilder
    private func sourceSection(_ model: ItemTooltipModel) -> some View {
        if let source = model.source {
            VStack(alignment: .leading, spacing: 6) {
                Label12(Copy.tooltipSource)
                Text(source).font(ScaledType.body).foregroundStyle(FSColor.ledgerInk1)
            }
            .accessibilityElement(children: .combine)
        }
    }

    @ViewBuilder
    private func nextBest(_ model: ItemTooltipModel) -> some View {
        if model.pickFooter != nil || !model.alternatives.isEmpty {
            VStack(alignment: .leading, spacing: 0) {
                Label12(Copy.tooltipNextBest).padding(.bottom, 8)
                if model.alternatives.isEmpty {
                    Text(Copy.tooltipNothingElse).font(ScaledType.meta).foregroundStyle(FSColor.ledgerInk2)
                }
                ForEach(model.alternatives) { alt in
                    HStack(spacing: 12) {
                        ItemIconView(icon: alt.look.icon, quality: alt.look.quality, build: request.build, size: 36)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(alt.look.name ?? Copy.itemsNotInData).font(ScaledType.body)
                                .foregroundStyle(ItemQuality(value: alt.look.quality).text)
                            Text(alt.meta).font(ScaledType.meta).foregroundStyle(FSColor.ledgerInk2)
                            if let source = alt.source {
                                Text(source).font(ScaledType.meta).foregroundStyle(FSColor.ledgerInk2)
                            }
                        }
                    }
                    .padding(.vertical, 10)
                    .accessibilityElement(children: .combine)
                    Divider().overlay(FSColor.lineSoft)
                }
            }
        }
    }
}

/// The game-tooltip panel: near-black, `#3a4256` hairline, the client's line order.
struct ItemTooltipPanel: View {
    let model: ItemTooltipModel
    /// `+12.6 DPS` over what is equipped, closing the panel in gold (the item sheet); nil for none.
    var gain: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(model.look.name ?? Copy.itemsNotInData).foregroundStyle(ItemQuality(value: model.look.quality).text)
                .type(TypeRole(face: FSFont.bodyBold, size: 17, lineHeight: 22, scalesWith: .body))
            if !model.known {
                line(Copy.itemsNotInData, color: FSColor.ledgerInk2)
            }
            if let binds = model.binds { line(binds) }
            if model.unique { line(Copy.tooltipUnique) }
            if model.slotName != nil || model.typeName != nil {
                ViewThatFits(in: .horizontal) {
                    HStack {
                        Text(model.slotName ?? "")
                        Spacer(minLength: 12)
                        Text(model.typeName ?? "")
                    }
                    VStack(alignment: .leading, spacing: 4) {
                        Text(model.slotName ?? "")
                        if let type = model.typeName { Text(type) }
                    }
                }
                .font(ScaledType.tooltip)
                .foregroundStyle(FSColor.ledgerInk1)
            }
            if let armor = model.armor { line(armor) }
            if let damage = model.weaponDamage, let speed = model.weaponSpeed {
                ViewThatFits(in: .horizontal) {
                    HStack { Text(damage); Spacer(minLength: 12); Text(speed) }
                    VStack(alignment: .leading, spacing: 4) { Text(damage); Text(speed) }
                }
                .font(ScaledType.tooltip).foregroundStyle(FSColor.ledgerInk1)
            }
            if let dps = model.weaponDPS { line(dps) }
            ForEach(model.stats, id: \.self) { line($0) }
            if let requires = model.requiresLevel { line(requires).padding(.top, 6) }
            // The client's order, as Android draws it: Requires Level, the green `Equip:`
            // sentences and the effect, then the set block, then the item level.
            ForEach(model.equipLines, id: \.self) { line($0, color: FSColor.parseGreen) }
            if let effect = model.effect { line(effect, color: FSColor.parseGreen) }
            if let set = model.setName {
                line(set, color: FSColor.parseGold).padding(.top, 6)
                ForEach(model.setBonuses, id: \.self) { line($0, color: FSColor.ledgerInk2) }
            }
            if let level = model.itemLevel { line(level, color: FSColor.parseGold) }
            if let gain {
                Text(gain).font(ScaledType.tooltip.weight(.semibold)).foregroundStyle(FSColor.ledgerMetalGilt)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        // The mock's 12 and its 1 pt border.
        .padding(.vertical, 14)
        .padding(.horizontal, 14)
        .background(GameColors.tooltipPanel, in: .rect(cornerRadius: FSRadius.legacyControl))
        .overlay(RoundedRectangle(cornerRadius: FSRadius.legacyControl).stroke(GameColors.iconLine))
        .accessibilityElement(children: .combine)
    }

    private func line(_ text: String, color: Color = FSColor.ledgerInk1) -> some View {
        Text(text).type(Self.lineBox).foregroundStyle(color).fixedSize(horizontal: false, vertical: true)
    }

    /// The client's tooltip line: 16 on 22.
    static var lineBox: TypeRole { TypeRole(face: FSFont.body, size: 16, lineHeight: 22, scalesWith: .body) }
}
