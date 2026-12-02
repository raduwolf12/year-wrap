// TEMPLATE: copy to client/editions/<YEAR>.js (see docs/EDITIONS.md), then replace every TODO.
// One file = one year's whole look and feel. Everything except year/id/name/palettes/decor is optional.
;(window.TrekWrapEditions = window.TrekWrapEditions || []).push({
  year: 2027,                 // TODO: the year this edition wraps. Shipping it replaces that year's "being built" placeholder.
  id: 'todo',                 // TODO: unique lowercase id; all CSS below is scoped under .t-<id>
  name: 'TODO Edition Name',  // shown on the intro slide and in every slide's footer
  tagline: 'TODO: one line for the intro. {year} is replaced with the year.',

  // Pacing. Omit both for the defaults (auto-advance every 6.5 s).
  // autoplay: false,         // self-paced: the viewer taps through
  // durationMs: 5000,
  // nextButton: true,        // show a round "Next" button bottom-left (good with autoplay: false)

  // One palette per slide, cycling: [background, accent A, accent B, text]. Check text contrast on each.
  palettes: [['#101010', '#ff0066', '#00ccff', '#ffffff']],
  // bg: function (p) { return 'linear-gradient(180deg, ' + p[0] + ', ' + p[1] + ')' },  // optional non-flat background

  // Decorations behind the text. k.deco(parent, className, inlineCss) adds an absolutely positioned div.
  // i is the slide index, handy for alternating layouts.
  decor: function (d, p, i, k) {
    k.deco(d, 'blob', 'background:' + p[1] + ';' + (i % 2 ? 'left' : 'right') + ':-80px;top:-60px')
  },

  // Which slides, in what order. Core ids: intro trips days first top month places distance
  // spend personality story summary. Must start with intro and include summary. Omit for all core slides.
  order: ['intro', 'trips', 'days', 'signature', 'top', 'month', 'places', 'spend', 'personality', 'story', 'summary'],

  // This year's gimmick: one or more slides only this edition has (2026: a card pack to tear open). Built only from /wrap data (see README).
  slides: {
    signature: {
      // has: function (w) { return w.trips.length >= 2 },   // return false to skip it for this viewer
      // hold: true,                                          // don't auto-advance (e.g. it waits for a tap)
      build: function (s, w, k) {
        // k: el, line, deco, countUp, plural, fmtNum, fmtMoney, fmtDate, MONTHS, next(), go(i), edition, persona
        k.line(s, 'k', 'TODO kicker')
        k.line(s, 'h', 'TODO headline from ' + k.plural(w.tripCount, 'trip', 'trips'), .1)
      }
    }
  },

  // Optional: a new personality set and its label (2025 used "travel clubs").
  // personalityLabel: 'Your travel TODO',
  // personality: function (w) { return ['Title', 'One sentence.'] },

  // Scoped CSS: every rule starts with .t-<id> (the test enforces it). Prefix @keyframes names with the id too.
  css: [
    '.t-todo .blob { width: 260px; height: 260px; border-radius: 50%; opacity: .6; }',
    '.t-todo .mega { letter-spacing: -.05em; }'
  ].join('\n')
})
