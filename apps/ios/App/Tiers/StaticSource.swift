import Auth
import Foundation
import Models
import Networking

/// The static files Tiers (Gear) and What changed (Activity) read: the tier lists, the changelog
/// and the key dates, through the offline cache. A protocol so the stores are tested without a network.
protocol StaticSource: Sendable {
    /// The build the tier lists are read from: `/data/active-build.json` (or its saved copy), else
    /// the app config's, else the copy bundled with the app.
    func activeBuild() async -> String
    func tiers(build: String) async throws(APIError) -> CachedFile<TiersFile>
    func cachedTiers(build: String) -> CachedFile<TiersFile>?
    func changelog() async throws(APIError) -> CachedFile<Changelog>
    func cachedChangelog() -> CachedFile<Changelog>?
    func keyDates() async -> [KeyDate]
}

/// The live source: the CDN through `CachedStaticDataClient`, as BiS reads it.
struct LiveStaticSource: StaticSource {
    let files: CachedStaticDataClient
    let bisSource: LiveBisDataSource

    func activeBuild() async -> String {
        if let build = try? await files.load(.getActiveBuild).value.build { return build }
        return await bisSource.activeBuild()
    }

    func tiers(build: String) async throws(APIError) -> CachedFile<TiersFile> { try await files.load(.getTiers(build: build)) }

    func cachedTiers(build: String) -> CachedFile<TiersFile>? { files.cached(.getTiers(build: build)) }

    func changelog() async throws(APIError) -> CachedFile<Changelog> { try await files.load(.getChangelog) }

    func cachedChangelog() -> CachedFile<Changelog>? { files.cached(.getChangelog) }

    func keyDates() async -> [KeyDate] { await bisSource.keyDates() }
}

/// What Tiers and What changed need from the app.
struct StaticDependencies {
    let source: any StaticSource
    let specs: SpecCatalog
    let now: @Sendable () -> Date

    @MainActor
    static func live(_ environment: AppEnvironment, session: SessionStore?) -> StaticDependencies {
        let files = environment.staticData.files
        let bis = LiveBisDataSource(
            files: files, appConfig: environment.appConfig,
            character: { session?.currentCharacter }, bundledBuild: BundledBuild.read()
        )
        return StaticDependencies(source: LiveStaticSource(files: files, bisSource: bis), specs: .bundled(), now: { Date() })
    }
}
