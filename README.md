# year-wrap

> Your travel year as a Wrapped-style story: swipeable full-screen slides for your TREK trips.

![screenshot](./docs/screenshot.png)

## What it does

Year Wrap adds a page to the top navigation that plays your chosen year back as a story, one bold full-screen slide at a time:

1. **Intro**: your year, big.
2. **Trips**: how many you took, and how often that is.
3. **Days away**: total days, and what share of the year that was. A trip that crosses New Year only counts the days inside the selected year.
4. **First trip** of the year.
5. **Top trips**, ranked by days on the road.
6. **Busiest month**, with an animated month-by-month chart.
7. **Places saved**, and your most planned trip.
8. **Distance**: a straight-line estimate joining the centre of each trip's places in date order, so treat it as a rough number.
9. **Countries** in your Atlas (all time, if the Atlas addon is on).
10. **Spending**, kept separate for each currency so no exchange rate is ever guessed (if the Costs addon is on).
11. **Your travel personality**: Frequent Flyer, Slow Traveler, Weekend Escaper, Master Planner or Curious Explorer, picked from your stats.
12. **Your story**: an optional summary written by your own AI provider. It only runs when you press the button, and it's cached.
13. **Summary card** with your headline stats, and a replay button.

### A new look every year

Each year gets its own edition, with different colours, type and moving decorations, so every wrap feels fresh:

| Year | Edition | Look |
|---|---|---|
| 2026 | Neon Nights | Dark synthwave night, glowing numbers, a moving neon grid floor |
| 2027 | Scrapbook | Cream paper, tilted stickers and tape, highlighter numbers |
| 2028 | Loud | Flat neon colours, heavy type, hard shadows, hazard stripes |
| 2029 | Golden Hour | Retro gradient sky, a striped setting sun, italic serif |
| 2030 | Pop | Bold duotones with drifting colour blobs |

After that the editions repeat (2031 is Neon Nights again), and earlier years count back (2025 is Pop). Editions are defined in `THEMES` in `client/index.html`.

Slides with nothing to show are skipped. Tap the right side (or press →) to go forward, the left side (or ←) to go back, and hold (or press Space) to pause. Slides move on by themselves after a few seconds. Animations switch off when the system asks for reduced motion.

Everything is computed when you open the page. Nothing runs in the background, and nothing is written to your trips.

## Screenshots

The store image is `docs/screenshot.png`, shown above: one slide of the story player inside TREK.

## Permissions

| Permission | Why |
|---|---|
| `db:own` | Stores the cached AI summary for each user and year in the plugin's private database. |
| `db:read:trips` | Reads the trips you can access, plus each trip's saved places, to count trips, days and places. |
| `db:read:costs` | Reads budget items to total your spending for the year. Skipped quietly if the Costs addon is off. |
| `db:read:atlas` | Reads the countries you marked as visited in the Atlas. Skipped quietly if the Atlas addon is off. |
| `ai:invoke` | Sends the summary figures to your own AI provider when you press the story button. |
| `hook:user-data` | Lets TREK erase or export the cached summaries when an account is deleted or exported. |

## Setup

Install the plugin from Admin, then Plugins, approve the permissions above and activate it. A "Year Wrap" entry appears in the top navigation for every user. No settings are needed. The story button needs an AI provider configured in TREK; the Costs and Atlas addons are optional. Trips without start and end dates are ignored.

## Development

```
npx trek-plugin-sdk dev
```

Then open http://localhost:4317/preview. Sample data lives in `dev-fixtures.json`.

## License

MIT
