FIX

# AI-slop verdict: /sim holding state and BiS band hold (13c290437, 5d6879809)

First impression: the page chrome (name in class colour, real crest, real tabs, real run bar) reads as a player's tool. The body of the hold reads as a generic skeleton screen: nine dark text-line bars on parchment.

## Tells

1. (13, close to 12-style placeholder) /sim hold, gear region: `<Skeleton lines={9}>` draws nine stacked text-row bars of cycling widths (w-3/4, w-1/2, w-5/6, w-2/3) for a region that settles into a paperdoll plus a rotation panel. The shape matches nothing that arrives, so the reveal is a swap, not a fill. Dark near-black slabs on tan parchment are also the heaviest thing on the page and fight the header. The widths are the stock "looks like paragraph text" cycle. It resolves (about 600 ms, hold out at 739 ms, lazy skeleton out at 1015 ms), so it is not a never-ending skeleton, but it is a template.
   Instead: draw the real frame. The parchment panel with the empty paperdoll slot columns (slots are fixed geometry) and the rotation panel's dark outline, no bars. Or show nothing in the body and keep only the real header, tabs and run bar, which already hold the geometry.
2. (13) Header right column: two more bars where the "Not simulated yet" / spec-support meta settles. Same slab style; fine as a short hold but they are unrelated to the line lengths that arrive.
3. Two skeletons in sequence on the same region (sim-hold, then sim-lazy-skeleton at 740 ms): the visitor sees the bars reset. Same component, so the swap is mostly invisible, but the hold should hand over without redrawing.
4. BiS hold (signed in, first frame at 400 ms): a bare parchment field with the real filter row and no content, then the full paperdoll at 800 ms. No shimmer, no spinner, no copy. This is the right restraint. Minor: an empty tan block for about 400 ms reads as a broken frame; it is acceptable.

## Not found
Glow, gradient, glass, spinner soup, placeholder copy ("Loading your character..."), emoji, pills. The sr-only "Loading" label is screen-reader only. aria-busy is set correctly.

## Authentic, keep
- Real character name in class colour and the real crest from the pointer, not a grey circle.
- Real tab row and a real run bar at its defaults, inert, same chrome as ready.
- BiS holding with zero decoration and the band chosen before first paint.
- Geometry held so nothing jumps.

## Verdict
FIX. Not a hard visual-tell failure, but the nine-bar gear slab is the generic skeleton look the owner rejects. Replace it with the real paperdoll frame (or nothing) and the PASS is clean.
