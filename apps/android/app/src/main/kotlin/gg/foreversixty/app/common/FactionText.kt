package gg.foreversixty.app.common

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.text.InlineTextContent
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.Placeholder
import androidx.compose.ui.text.PlaceholderVerticalAlign
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.em
import gg.foreversixty.app.R

/** The faction slugs the crest knows, the catalog's word for each read at the call site. */
private const val ALLIANCE = "alliance"
private const val HORDE = "horde"

/** The crest's slot before the word, in ems of the line's type; the gap after it. */
private val CREST_EM = 1.em
private const val GAP = " "

/**
 * The one faction label (owner 2026-12-08): a line where every `Alliance` or `Horde` carries its
 * crest just before the word (`60 raid · [crest] Alliance · Change`). Any line that can name a
 * faction goes through here, so the crest never goes missing; a line without one reads as plain text.
 */
@Composable
fun FactionText(
    text: AnnotatedString,
    style: TextStyle,
    color: Color,
    modifier: Modifier = Modifier,
    maxLines: Int = Int.MAX_VALUE,
    overflow: TextOverflow = TextOverflow.Clip,
) {
    val words = mapOf(stringResource(R.string.bis_faction_alliance) to ALLIANCE, stringResource(R.string.bis_faction_horde) to HORDE)
    val marked = remember(text, words) { withCrests(text, words) }
    Text(marked, style = style, color = color, modifier = modifier, maxLines = maxLines, overflow = overflow, inlineContent = CRESTS)
}

@Composable
fun FactionText(text: String, style: TextStyle, color: Color, modifier: Modifier = Modifier, maxLines: Int = Int.MAX_VALUE) =
    FactionText(AnnotatedString(text), style, color, modifier, maxLines)

/** [text] with a crest placeholder before each faction word of [words] (word to slug); its styles kept. */
internal fun withCrests(text: AnnotatedString, words: Map<String, String>): AnnotatedString {
    val pattern = words.keys.joinToString("|") { Regex.escape(it) }.takeIf { it.isNotEmpty() } ?: return text
    val hits = Regex("\\b($pattern)\\b").findAll(text.text).toList()
    if (hits.isEmpty()) return text
    return buildAnnotatedString {
        var at = 0
        hits.forEach { hit ->
            append(text.subSequence(at, hit.range.first))
            // The crest stands before the word, which stays text (TalkBack reads the word once).
            appendInlineContent(words.getValue(hit.value))
            append(GAP)
            at = hit.range.first
        }
        append(text.subSequence(at, text.length))
    }
}

private val CRESTS: Map<String, InlineTextContent> = listOf(ALLIANCE, HORDE).associateWith { slug ->
    InlineTextContent(Placeholder(CREST_EM, CREST_EM, PlaceholderVerticalAlign.TextCenter)) {
        factionOf(slug)?.let { Image(painterResource(it), contentDescription = null, modifier = Modifier.fillMaxSize()) }
    }
}
