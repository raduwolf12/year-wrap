# Releasing a new Year Wrap edition

Every December the wrap gets a new edition: a new look, and one **gimmick**, a single interactive idea the whole edition is built around (2026: opening a card pack). Past years keep the
edition they shipped with forever. Years after the newest edition show a "your wrap is being built, come
back in December <year>" placeholder (no stats) until their edition ships; in December itself it says it's
almost ready. Shipping `<YEAR>.js` replaces the placeholder for that year automatically. Years before the
first edition use the built-in Classic, and a skipped year between two editions uses the earlier one.

| Year | Edition | Look | Gimmick / new idea |
|---|---|---|---|
| ≤ 2021 | Classic (built in) | Bold duotones, drifting colour blobs | The original slide set |
| 2022 | Neon Nights | Synthwave night, glowing numbers, moving neon floor | Arcade quiz: guess your trip count, longest trip and busiest month for 1000 points each, then a high-score screen |
| 2023 | Golden Hour | Retro gradient sky, striped setting sun, italic serif | Postcards: your trips as a stack of postcards to flip over and send off, plus your seasons |
| 2024 | Loud | Flat neon, heavy type, hard shadows, hazard stripes | Scratch cards: scratch the foil off your big numbers and your word of the year |
| 2025 | Scrapbook | Cream paper, stickers and tape, highlighter numbers | Instant photos: tap a blank photo and it develops into your stat; self-paced, with travel clubs |
| 2026 | Afterglow | Grainy black, blurred iridescent light, coral/lime/lavender, centred | **Pack opening**: tear a foil pack, pull your top 3 trips as flip cards with rarities (#1 is holo), see your collection |

## The idea behind it

Spotify's Wrapped does two things each year, and an edition should do both:

1. **A new visual identity**, not a recolour. Wrapped went from interlocking shapes (2022) to a chaotic
   early-internet look (2023), loud colour and motion (2024), and a black-and-white magazine "mixtape" (2025).
2. **At least one new mechanic.** Wrapped cut its content by about 40% while making it bolder (2024), and
   added a guess-your-top-song quiz, listening clubs and self-paced viewing (2025).

2026 Wrapped added a third: **a gimmick**. Its top artists came as a pack of collectible cards to open. One tactile idea per year is what people remember and share, so every edition needs one.

So each edition file sets the look (palettes, decor, CSS) **and** the content (slide order, a signature
slide, optionally a personality set and pacing).

## December checklist

1. **Design** (start early, Spotify starts in June): pick a visual direction and one gimmick that needs only
   the data `/wrap` already returns (trips with days, places, months, spend, distance). There is no year-specific country data: the Atlas only stores an all-time list.
   Don't change the server for an edition: the AI story cache key doesn't include the edition.
2. `cp docs/edition-template.js client/editions/<YEAR>.js` and fill in every TODO.
3. Add `<script src="./editions/<YEAR>.js"></script>` in `client/index.html` after the previous year's line.
4. Add a sample trip for `<YEAR>` to `dev-fixtures.json` (and restart `dev`; fixtures don't hot-reload).
5. `npm test`: checks the file loads, is wired up, has valid palettes, scoped CSS, and the year mapping.
6. `npx trek-plugin-sdk dev`, open http://localhost:4317/preview, and step through the new year, the year
   before it (unchanged?) and the year after (shows the "being built" placeholder?). Check light and dark TREK themes.
7. Retake `docs/screenshot.png` with the new edition, and add a row to the table above and in the README.
8. Bump the **minor** version in `trek-plugin.json` and `package.json`, then `npx trek-plugin-sdk validate`.
9. Commit, push, and publish the release (tag `vX.Y.0`).
10. After packing, `unzip -l plugin.zip` must list `client/editions/<YEAR>.js`.

## Rules of thumb

- Keep text readable: check every palette's text colour against its background.
- Check both layouts: desktop is a 960×540 landscape card (`.story.wide`, text column 560px wide), phones get the 9:16 portrait card. Narrow the preview window below 820px to see portrait. Decorations placed for portrait may need a `.story.wide` tweak in the edition CSS.
- Respect reduced motion: animate decorations through CSS so the global reduced-motion rule turns them off.
- Edition files load from the plugin's own path, which TREK's sandbox allows. If one fails to load, the
  page falls back to the previous edition or Classic rather than breaking.
