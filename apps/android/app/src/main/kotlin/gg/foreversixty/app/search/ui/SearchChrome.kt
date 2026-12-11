package gg.foreversixty.app.search.ui

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import gg.foreversixty.app.R
import gg.foreversixty.app.designsystem.FsColor

/**
 * A root bar (Home, Raids, BiS): [selector] in the leading slot and, while [onSearch] is set, the
 * 48 dp search button at the trailing edge (spec §3.2). Without it the bar is the selector alone.
 */
@Composable
fun RootSearchBar(onSearch: (() -> Unit)?, selector: @Composable () -> Unit) {
    if (onSearch == null) {
        selector()
        return
    }
    Row(Modifier.fillMaxWidth().padding(end = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.weight(1f)) { selector() }
        SearchButton(onSearch)
    }
}

@Composable
fun SearchButton(onClick: () -> Unit) {
    IconButton(onClick = onClick) {
        Icon(Icons.Filled.Search, contentDescription = stringResource(R.string.search_button), tint = FsColor.ledgerMetalGilt)
    }
}
