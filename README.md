# year-wrap

> Your travel year as a Wrapped-style story: swipeable full-screen slides for your TREK trips.

![screenshot](./docs/screenshot.png)

## What it does

Year Wrap adds a page to the top navigation that plays your chosen year back as a story, one bold full-screen slide at a time. Which slides you see, and in what order, depends on the year's edition (below). The core set is:

1. **Intro**: your year, big.
2. **Trips**: how many you took, and how often that is.
3. **Days away**: total days, and what share of the year that was. A trip that crosses New Year only counts the days inside the selected year.
4. **First trip** of the year.
5. **Top trips**, ranked by days on the road.
6. **Busiest month**, with an animated month-by-month chart.
7. **Places saved**, and your most planned trip.
8. **Distance between your destinations**: straight lines joining the centre of each trip's places in date order. It doesn't count getting home or moving around inside a trip, so it's a lower bound, not distance travelled.
9. **Spending** (if the Costs addon is on): every expense is converted to its trip's currency the way TREK's budget does it, then everything is added up in the currency most of your trips use, at today's rates. Expenses in a currency TREK has no rate for are listed separately rather than guessed.
10. **Your travel personality**: Frequent Flyer, Slow Traveler, Weekend Escaper, Master Planner or Curious Explorer, picked from your stats.
11. **Your story**: an optional summary written by your own AI provider. It only runs when you press the button, and it's cached.
12. **Summary card** with your headline stats, and a replay button.

### A new edition every December

Like the big music recaps, every year gets its own edition: a new look and one **gimmick**, a single interactive idea the edition is built around. Past years keep the edition they shipped with. Years after the newest edition show a "your wrap is being built, come back in December" placeholder until their edition is released.

| Year | Edition | Look | Gimmick |
|---|---|---|---|
| up to 2021 | Classic | Bold duotones with drifting colour blobs | The original slide set |
| 2022 | Neon Nights | Dark synthwave night, glowing numbers, a moving neon grid floor | Arcade quiz: guess your trip count, longest trip and busiest month for 1000 points each, then a high-score screen |
| 2023 | Golden Hour | Retro gradient sky, a striped setting sun, italic serif | Postcards: your trips as a stack of postcards to flip over and send off, plus your seasons |
| 2024 | Loud | Flat neon colours, heavy type, hard shadows, hazard stripes | Scratch cards: scratch the foil off your big numbers and your word of the year |
| 2025 | Scrapbook | Cream paper, tilted stickers and tape, highlighter numbers | Instant photos: tap a blank photo and it develops into your stat; self-paced, with travel clubs |
| 2026 | Afterglow | Grainy black with blurred iridescent light, coral, lime and lavender type | Pack opening: tear open a foil pack and pull your top 3 trips as collectible flip cards with rarities (the #1 card is holo), then see your collection |

On a computer the story plays as a large landscape card that scales to your window; on phones and tablets it is a portrait story, like a social media story. Slides with nothing to show are skipped. Tap the right side (or press →) to go forward, the left side (or ←) to go back, and hold (or press Space) to pause. Most editions move on by themselves after a few seconds; a slide with something to tap, scratch or open waits for you. Animations switch off when the system asks for reduced motion.

Everything is computed when you open the page. Nothing runs in the background, and nothing is written to your trips.

## Screenshots

The store image is `docs/screenshot.png`, shown above: one slide of the story player inside TREK.

## Permissions

| Permission | Why |
|---|---|
| `db:own` | Stores the cached AI summary for each user and year in the plugin's private database. |
| `db:read:trips` | Reads the trips you can access, plus each trip's saved places, to count trips, days and places. |
| `db:read:costs` | Reads budget items to total your spending for the year. Skipped quietly if the Costs addon is off. |
| `rates:read` | Reads TREK's cached exchange rates, so spending in different currencies adds up to one total (the same live conversion TREK's budget uses for expenses without a fixed rate). No personal data is sent. |
| `ai:invoke` | Sends the summary figures to your own AI provider when you press the story button. |
| `hook:user-data` | Lets TREK erase or export the cached summaries when an account is deleted or exported. |

## Setup

Install the plugin from Admin, then Plugins, approve the permissions above and activate it. A "Year Wrap" entry appears in the top navigation for every user. No settings are needed. The story button needs an AI provider configured in TREK; the Costs addon is optional. Trips without start and end dates are ignored.

## Development

```
npx trek-plugin-sdk dev
```

Then open http://localhost:4317/preview. Sample data lives in `dev-fixtures.json`, with trips in several years so you can flip between editions. `npm test` checks every edition file.

Each edition is one file in `client/editions/<year>.js`. To ship next December's, follow [docs/EDITIONS.md](docs/EDITIONS.md), starting from `docs/edition-template.js`.

## License

MIT
