package gg.foreversixty.app.menu

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.res.painterResource
import gg.foreversixty.app.common.crestOf
import gg.foreversixty.app.common.FactionMark
import gg.foreversixty.app.designsystem.FsColor
import gg.foreversixty.app.designsystem.ParityItemKind
import gg.foreversixty.app.designsystem.parityItem

/**
 * A character's ringed class crest in its faction-coloured ring with the faction emblem as a badge on its
 * top right: the profile button, the drawer's head and its Switch character rows (one crest language).
 * Without a [className] (signed out) the ring holds the person glyph.
 * The parity inventory counts the crest and the badge as images, as the mock's two `img`s.
 */
@Composable
fun CharacterPortrait(faction: String?, size: Dp, modifier: Modifier = Modifier, className: String? = null) {
    val ring = faction?.let(::ringOf) ?: FsColor.ledgerInk2
    Box(modifier.size(size)) {
        Box(
            Modifier
                .fillMaxSize()
                .border(RING, ring, CircleShape)
                .clip(CircleShape)
                .background(FsColor.ledgerSurfacePanel),
            contentAlignment = Alignment.Center,
        ) {
            Stand(crestOf(className), size)
        }
        if (faction != null) {
            val badge = size * BADGE_RATIO
            Box(
                Modifier
                    .align(Alignment.TopEnd)
                    .offset(x = BADGE_OUT_X, y = -BADGE_OUT_Y)
                    .shadow(1.dp, CircleShape, ambientColor = FsColor.ledgerSurfaceCanvas, spotColor = FsColor.ledgerSurfaceCanvas)
                    .parityItem(ParityItemKind.Image),
            ) {
                FactionMark(faction, badge)
            }
        }
    }
}

/** What fills the ring: the class crest when the caller names one, else the person glyph. */
@Composable
private fun Stand(crest: Int?, size: Dp) {
    if (crest != null) {
        Image(painterResource(crest), contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize().parityItem(ParityItemKind.Image))
    } else {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Icon(Icons.Outlined.Person, contentDescription = null, tint = FsColor.ledgerInk2, modifier = Modifier.size(size * GLYPH_RATIO))
        }
    }
}


/** The ring is the faction's bar colour (tokens `color.faction.allianceBar`, `hordeBar`). */
private fun ringOf(faction: String): Color = if (faction == "horde") FsColor.hordeBar else FsColor.allianceBar

private val RING = 2.dp
private val BADGE_OUT_X = 4.dp
private val BADGE_OUT_Y = 3.dp
private const val GLYPH_RATIO = 0.6f

/** The badge is 40% of the portrait's diameter (ws_app_frame.py BADGE). */
private const val BADGE_RATIO = 0.4f
