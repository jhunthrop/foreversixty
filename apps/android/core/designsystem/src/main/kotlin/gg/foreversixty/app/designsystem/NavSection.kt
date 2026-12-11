package gg.foreversixty.app.designsystem

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp

/** The drawer's section head type (ledger.css `.nav-section`): 12 sp, 600, tracked .16em. */
private val NAV_SECTION = TextStyle(fontFamily = FsFont.body, fontWeight = FontWeight.SemiBold, fontSize = 12.sp, lineHeight = 16.sp, letterSpacing = 0.16.em)

/**
 * A drawer section head (board android-6): the label in tracked small caps, then a gilt rule that
 * fades out. The one place tracked capitals stay (ledger.css `.nav-section`): the copy stays
 * sentence case in the catalog and only this component sets it in capitals; TalkBack reads the
 * catalog's words.
 */
@Composable
fun NavSectionHead(text: String, modifier: Modifier = Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        Text(
            text.uppercase(LocalConfiguration.current.locales[0]),
            style = NAV_SECTION,
            color = FsColor.ledgerInk3,
            modifier = Modifier.semantics {
                heading()
                contentDescription = text
            },
        )
        Box(
            Modifier
                .padding(start = FsSpace.space3)
                .weight(1f)
                .height(1.dp)
                .background(Brush.horizontalGradient(listOf(FsColor.ledgerRuleGilt, Color.Transparent))),
        )
    }
}
