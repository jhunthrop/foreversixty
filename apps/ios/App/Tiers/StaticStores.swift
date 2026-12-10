import Foundation
import Models
import Networking
import Observation

/// What a region draws from one static file (v1 §5.0): skeletons, the file (with the offline
/// stamp when it is the saved copy), the not-saved sentence, or the error.
enum StaticPhase<Value: Equatable & Sendable>: Equatable, Sendable {
    case loading
    case loaded(Value, offlineSince: Date?)
    /// Offline, and this file was never saved.
    case notCached
    case failed

    var value: Value? {
        if case let .loaded(value, _) = self { return value }
        return nil
    }

    /// The saved copy, drawn at once before the request.
    static func saved(_ file: CachedFile<Value>?) -> StaticPhase? {
        file.map { .loaded($0.value, offlineSince: nil) }
    }

    /// The phase after a request: the fresh file, the saved copy when offline, the not-saved
    /// sentence, or the error. A refresh that fails keeps what is drawn (no skeleton, no error).
    func after(_ result: Result<CachedFile<Value>, APIError>) -> StaticPhase {
        switch result {
        case let .success(file):
            return .loaded(file.value, offlineSince: file.isFromCache ? file.savedAt : nil)
        case let .failure(error):
            if value != nil { return self }
            if case .transport = error { return .notCached }
            return .failed
        }
    }
}

extension Result where Failure == APIError {
    /// Runs a typed-throwing read into a Result.
    static func of(_ operation: @Sendable () async throws(APIError) -> Success) async -> Result {
        do {
            return try await .success(operation())
        } catch {
            return .failure(error)
        }
    }
}

/// The tier lists and the chosen role and faction (Gear's Tiers segment).
@MainActor
@Observable
final class TiersStore {
    private(set) var phase: StaticPhase<TiersFile> = .loading
    var choice: TierChoice
    private let source: any StaticSource

    init(source: any StaticSource, choice: TierChoice) {
        self.source = source
        self.choice = choice
    }

    func load() async {
        let build = await source.activeBuild()
        if case .loading = phase, let saved = StaticPhase.saved(source.cachedTiers(build: build)) { phase = saved }
        let source = source
        phase = phase.after(await Result.of { () async throws(APIError) in try await source.tiers(build: build) })
    }
}

/// What changed (Activity): the key dates (always answered: CDN, saved or bundled) and the changelog.
@MainActor
@Observable
final class ChangesStore {
    private(set) var dates: [KeyDateRow]?
    private(set) var changelog: StaticPhase<Changelog> = .loading
    private let source: any StaticSource
    private let now: @Sendable () -> Date

    init(source: any StaticSource, now: @escaping @Sendable () -> Date) {
        self.source = source
        self.now = now
    }

    func load() async {
        if case .loading = changelog, let saved = StaticPhase.saved(source.cachedChangelog()) { changelog = saved }
        let source = source
        async let dates = source.keyDates()
        let result = await Result.of { () async throws(APIError) in try await source.changelog() }
        self.dates = KeyDatesLogic.rows(await dates, now: now())
        changelog = changelog.after(result)
    }
}
