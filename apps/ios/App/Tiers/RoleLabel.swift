import Foundation
import Models

/// A role word as the tier lists print it: `DPS`, `Healer`, `Tank`.
enum RoleLabel {
    static let dps = "dps"
    static let healer = "healer"
    static let tank = "tank"

    static func label(_ role: String) -> String {
        switch role {
        case healer: Copy.tiersRoleHealer
        case tank: Copy.tiersRoleTank
        default: Copy.tiersRoleDps
        }
    }
}

