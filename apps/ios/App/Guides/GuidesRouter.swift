import Foundation
import Observation
import Routing

/// A screen the Guides tab pushes (spec §3.1): a class page, a guide.
enum GuidesRoute: Hashable {
    case classPage(String)
    /// A guide by its key, `shaman-elemental`.
    case guide(String)
}

/// Where guide links go: the shell pushes Guides, and Guides takes the pending route and pushes it.
@MainActor
@Observable
final class GuidesRouter {
    /// A guide a link asked for, waiting for Guides to push it.
    private(set) var pending: GuidesRoute?

    /// The guide file's key: `{class}-{spec}` (app-v1.md W3-C1).
    static func key(className: String, spec: String) -> String { "\(className)-\(spec)" }

    static func handles(_ link: DeepLink) -> Bool {
        switch link {
        case .guides, .guide: true
        default: false
        }
    }

    /// `/app/guides` opens Guides; `/app/guides/{class}/{spec}` that guide over it.
    func open(_ link: DeepLink) {
        switch link {
        case .guides: pending = nil
        case let .guide(className, spec): pending = .guide(Self.key(className: className, spec: spec))
        default: return
        }
    }

    /// `/guides/{class}`: that class's page over Guides. Always true, so the caller opens Guides.
    func openClass(_ className: String) -> Bool {
        pending = .classPage(className)
        return true
    }

    func takePending() -> GuidesRoute? {
        defer { pending = nil }
        return pending
    }
}
