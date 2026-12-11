package gg.foreversixty.app.tiers

import gg.foreversixty.app.bis.BisTestData
import gg.foreversixty.app.bis.SpecInfo
import gg.foreversixty.app.model.Changelog
import gg.foreversixty.app.model.KeyDate
import gg.foreversixty.app.model.TiersFile
import gg.foreversixty.app.network.ApiError
import gg.foreversixty.app.network.ApiResult
import gg.foreversixty.app.network.CachedFile
import gg.foreversixty.app.network.ClasspathFixtureSource
import gg.foreversixty.app.network.FixtureRoutes
import gg.foreversixty.app.network.InMemoryStaticFileCache
import gg.foreversixty.app.network.StaticDataClient
import gg.foreversixty.app.network.StaticEndpoints
import gg.foreversixty.app.network.StaticResource
import gg.foreversixty.app.tiers.logic.StaticFiles
import io.ktor.http.HttpMethod
import java.io.IOException
import java.time.Instant
import java.time.ZoneId
import kotlinx.serialization.builtins.ListSerializer

/**
 * Tiers and What changed test data: the W3-C1 contract fixtures, read as the app reads them.
 * Emberquill (Fire Mage) for the DPS list, Kraggor (Protection Warrior) for the tank list.
 */
object TiersTestData {
    const val FIRE = "mage-fire"
    const val PROTECTION = "warrior-protection"

    /** Sunday 1 November 2026, 15:00 UTC: Name reservation is running, First raids ahead. */
    val now: Instant = Instant.parse("2026-11-01T15:00:00Z")
    val zone: ZoneId = ZoneId.of("UTC")

    fun tiers(): TiersFile = BisTestData.fixture("cdn.tiers", TiersFile.serializer())
    fun changelog(): Changelog = BisTestData.fixture("cdn.changelog", Changelog.serializer())
    fun dates(): List<KeyDate> = BisTestData.fixture("cdn.dates", ListSerializer(KeyDate.serializer()))

    fun spec(key: String): SpecInfo = requireNotNull(BisTestData.catalog().spec(key)) { key }
}

/**
 * The static files from the fixtures through an in-memory offline cache, the way the live
 * [gg.foreversixty.app.tiers.logic.LiveStaticFiles] answers: a good read is saved; offline answers the
 * saved copy or a network failure. [activeBuild] replaces the active-build fixture's answer.
 */
class FakeStaticFiles(val cache: InMemoryStaticFileCache = InMemoryStaticFileCache()) : StaticFiles {
    var offline = false
    var activeBuild: String? = null
    private val source = ClasspathFixtureSource(requireNotNull(javaClass.classLoader))

    override suspend fun <T> load(resource: StaticResource<T>): ApiResult<CachedFile<T>> {
        if (offline) return cached(resource)?.let { ApiResult.Success(it, "") } ?: ApiResult.Failure(ApiError.Network(IOException("offline")))
        val body = body(resource.path) ?: return ApiResult.Failure(ApiError.Status(NOT_FOUND))
        cache.write(body, resource.path, SAVED_AT)
        return when (val decoded = StaticDataClient.decode(resource, body)) {
            is ApiResult.Success -> ApiResult.Success(CachedFile(decoded.data, SAVED_AT, isFromCache = false), "")
            is ApiResult.Failure -> decoded
        }
    }

    override fun <T> cached(resource: StaticResource<T>): CachedFile<T>? {
        val entry = cache.read(resource.path) ?: return null
        val decoded = StaticDataClient.decode(resource, entry.body) as? ApiResult.Success ?: return null
        return CachedFile(decoded.data, entry.savedAtMillis, isFromCache = true)
    }

    private fun body(path: String): String? {
        if (path == StaticEndpoints.getActiveBuild().path) activeBuild?.let { return "{\"build\":\"$it\"}" }
        val name = FixtureRoutes.fileName(HttpMethod.Get, path) ?: return null
        return source.read(name)
    }

    companion object {
        /** Thursday 29 October 2026, 21:41 Chicago: when the saved copies were fetched. */
        val SAVED_AT: Long = Instant.parse("2026-10-30T02:41:00Z").toEpochMilli()
        private const val NOT_FOUND = 404
    }
}
