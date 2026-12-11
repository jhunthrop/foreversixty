import Foundation
import Observation
import Routing

/// A request for the BiS tab to show one list (a tier row, a `/app/bis` link).
struct BisRequest: Equatable, Sendable {
    let spec: String
    let range: BisRange
    /// Each request is new, so the same row tapped twice applies twice.
    let id = UUID()
}

/// The BiS tab's outside requests, applied by `BisScreen` over its own model.
@MainActor
@Observable
final class BisRouter {
    private(set) var request: BisRequest?
    /// A request for the Tiers segment (the menu's Tier list row, `/tiers`); new each time.
    private(set) var tiersRequest: UUID?

    /// Gear's Tiers segment.
    func openTiers() {
        tiersRequest = UUID()
    }

    /// That spec's level 60 raid list (a tier row, a `/app/bis` link).
    func openRaid(spec: String) {
        request = BisRequest(spec: spec, range: .raid)
    }

    static func handles(_ link: DeepLink) -> Bool {
        if case .bis = link { return true }
        return false
    }

    /// `/app/bis/{spec}`: the spec's level 60 raid list.
    func open(_ link: DeepLink) {
        guard case let .bis(spec) = link else { return }
        openRaid(spec: spec)
    }
}
