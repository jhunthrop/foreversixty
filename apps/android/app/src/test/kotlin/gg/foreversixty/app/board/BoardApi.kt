package gg.foreversixty.app.board

import gg.foreversixty.app.model.AccountCharacter
import gg.foreversixty.app.model.Me
import gg.foreversixty.app.model.mainCharacter
import gg.foreversixty.app.network.ApiClient
import gg.foreversixty.app.network.ApiConfig
import gg.foreversixty.app.network.ApiEndpoints
import gg.foreversixty.app.network.ApiMode
import gg.foreversixty.app.network.ApiResult
import gg.foreversixty.app.network.ClasspathFixtureSource
import gg.foreversixty.app.network.Endpoint
import gg.foreversixty.app.network.FixtureEngine
import gg.foreversixty.app.network.FixtureVariant
import gg.foreversixty.app.network.ForeverHttpClient
import gg.foreversixty.app.network.TokenProvider
import gg.foreversixty.app.raids.logic.LiveRaidService
import kotlinx.coroutines.runBlocking

/**
 * The board captures' API: the shared contract fixtures (docs/contracts/fixtures/app) answered through
 * [FixtureEngine] and the generated FixtureRoutes, with the officer's raid and badge, as iOS's
 * `-FSRaidFixture officer` captures read them. Nothing on a board is typed in a test.
 */
object BoardApi {
    /** The officer's raid and badge, and the guild home with its roster, as iOS's fixture guild extras read it. */
    private val variants = listOf("guild.raid", "guild.raid-badge").associateWith { FixtureVariant.Named(OFFICER) } +
        ("guild.home" to FixtureVariant.Named(ROSTER))

    val client: ApiClient by lazy {
        val source = ClasspathFixtureSource(requireNotNull(BoardApi::class.java.classLoader))
        val config = ApiConfig(baseUrl = "https://api.example.test", mode = ApiMode.Fixture)
        ApiClient(ForeverHttpClient.create(config, NoToken, FixtureEngine.create(source, variants)))
    }

    val raids by lazy { LiveRaidService(client) }

    /** The fixture's answer to [endpoint]; a fixture that does not answer fails the capture. */
    fun <T> get(endpoint: Endpoint<T>): T = when (val result = runBlocking { client.send(endpoint) }) {
        is ApiResult.Success -> result.data
        else -> error("the fixtures do not answer ${endpoint.path}: $result")
    }

    val me: Me by lazy { get(ApiEndpoints.getMe()) }

    /** `me`'s main: Gorvash. */
    val character: AccountCharacter by lazy { requireNotNull(me.mainCharacter) { "me.json has no main character" } }

    val guildId: Long by lazy { requireNotNull(character.guild).id }

    private const val OFFICER = "officer"
    private const val ROSTER = "roster"

    private object NoToken : TokenProvider {
        override suspend fun bearerToken(): String? = null
        override suspend fun discardBearerToken() = Unit
    }
}
