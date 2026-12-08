SHIP

# AI-slop verdict r2: double-load fix (283918065, 8dff61a38)

1. Nine-bar gear slab (tell 13): gone. /sim hold is the real Gear and Rotation panels with the empty paperdoll frame. Fill, not swap.
2. Header meta bars: gone, head drawn once with real text.
3. Double skeleton / redraw: gone. Frame holds from 400 ms, items fill in at 1200 ms, no reset.
4. BiS hold: real empty doll frame and panel titles (This set, What to stack, Where to go), then fills. Better than the bare tan block.

Minor, not blocking: at 200 ms on /sim the crest is a dark empty circle for one frame before the real crest. Preload the crest or hold it blank.

No glow, gradient, glass, spinner, placeholder copy, emoji or pills. PASS.
