import Auth
import Models
import SwiftUI

/// The profile menu and the screens its rows push (flows spec 2 and 3).
extension RootView {
    /// The drawer's content for the account as it stands.
    var menu: some View {
        let session = environment.session
        let me = signInAvailable ? session.phase.me : nil
        let summary = ProfileMenuSummary(
            me: me, current: me == nil ? nil : session.currentCharacter, facts: .init(),
            version: AccountCopy.version(environment.identity, data: environment.appConfig.current?.activeBuild), now: AppClock.now()
        )
        return ProfileMenuView(
            summary: summary, signingIn: session.phase == .signingIn,
            actions: ProfileMenuActions(
                pick: { character in
                    session.pick(character.key)
                    shell.closeMenu()
                },
                refresh: {
                    #if DEBUG
                    await MenuDebugLaunch.holdRefresh()
                    #endif
                    return await session.refresh()
                },
                open: { openMenuRow($0) },
                signIn: { Task { await session.signIn(deviceName: UIDevice.current.name) } },
                help: { openURL(AccountLinks.help) },
                privacy: { openURL(AccountLinks.privacy) },
                loadDevices: { [client = environment.client] in try? await client.send(.listDevices) },
                loadNotifications: { [client = environment.client] in
                    let settings = try? await LiveNotificationSettingsService(client: client).load()
                    #if DEBUG
                        return MenuDebugLaunch.notifications(settings)
                    #else
                        return settings
                    #endif
                }
            )
        )
        .environment(\.portraitSource, RemotePortraitSource.shared)
    }

    /// A menu row's screen, pushed under the tab the menu was opened on.
    @ViewBuilder
    func menuScreen(_ destination: MenuDestination) -> some View {
        let session = signInAvailable ? environment.session : nil
        switch destination {
        case .tiers, .patchNotes:
            // Never pushed: these rows select Gear's Tiers and Activity's What changed (openMenuRow).
            EmptyView()
        case .guides:
            GuidesScreen(
                dependencies: .live(environment, session: session), session: session,
                router: guidesRouter,
                openBis: { gear in
                    shell.selection = .gear
                    bisRouter.openRaid(spec: gear.spec, band: gear.band)
                }
            )
        case .sims:
            if let deps = HomeDependencies.live(environment).sims {
                SimsScreen(dependencies: deps, router: simsRouter)
            }
        case .reports:
            if let deps = HomeDependencies.live(environment).reports {
                ReportsScreen(
                    dependencies: deps, account: ReportsAccount.of(session?.phase.me, current: session?.currentCharacter),
                    router: reportsRouter
                )
            }
        case .rankings:
            if let deps = HomeDependencies.live(environment).rankings {
                let me = session?.phase.me
                RankingsScreen(
                    dependencies: deps, account: RankingsAccount.of(me, current: session?.currentCharacter),
                    reportsAccount: ReportsAccount.of(me, current: session?.currentCharacter), encounter: nil
                )
            }
        case .planner:
            YourBuildsScreen(dependencies: plannerRouter.dependencies, router: plannerRouter, newBuild: plannerNewBuild())
        case .notifications:
            NotificationSettingsScreen(service: LiveNotificationSettingsService(client: environment.client))
        case .devices, .offlineData:
            if let me = session?.phase.me {
                AccountRouteScreen(
                    route: Self.accountRoute(destination), me: me,
                    summary: YouSummary(me: me, current: session?.currentCharacter, deviceCount: nil, version: menuVersion),
                    session: environment.session, offlineData: offlineData
                )
            }
        case .settings:
            SettingsScreen(
                session: environment.session, version: menuVersion,
                liveSurfaces: environment.isAvailable(.widgets),
                onLiveSettingsChange: { Task { await environment.liveActivities.syncRaid(WidgetSnapshotStore.shared().load()) } },
                calendar: guildExtras.map { ($0, calendarSync) },
                offlineData: offlineData
            )
        }
    }

    private var menuVersion: String {
        AccountCopy.version(environment.identity, data: environment.appConfig.current?.activeBuild)
    }

    /// A menu row (ruling 11): Tier list selects Gear on its Tiers segment, What changed selects
    /// Activity; every other row pushes its screen under the tab the menu was opened on.
    func openMenuRow(_ destination: MenuDestination) {
        switch destination {
        case .tiers:
            shell.closeMenu()
            shell.selection = .gear
            bisRouter.openTiers()
        case .patchNotes:
            shell.closeMenu()
            shell.selection = .activity
        default:
            shell.open(destination)
        }
    }

    static func accountRoute(_ destination: MenuDestination) -> YouRoute {
        switch destination {
        case .devices: .devices
        case .offlineData: .offlineData
        default: .devices
        }
    }
}
