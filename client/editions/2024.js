// 2024 · Loud. Flat neon colour, heavy type, hard shadows, hazard stripes.
// Signature: fewer, bigger slides, plus "your year in one word".
;(window.TrekWrapEditions = window.TrekWrapEditions || []).push({
  year: 2024,
  id: 'loud',
  name: 'Loud',
  tagline: 'No filler. Just your {year}, turned all the way up.',
  durationMs: 5000,
  palettes: [['#d7ff00', '#000', '#ff3d00', '#000'], ['#000', '#d7ff00', '#fff', '#fff'], ['#ff3d00', '#000', '#fff', '#000'], ['#f2f2f2', '#2b2bff', '#ff3d00', '#000'], ['#2b2bff', '#d7ff00', '#fff', '#fff']],
  decor: function (d, p, i, k) { k.deco(d, 'stripes'); k.deco(d, 'box') },
  order: ['intro', 'trips', 'days', 'word', 'top', 'personality', 'story', 'summary'],
  slides: {
    word: {
      build: function (s, w, k) {
        var avg = w.tripCount ? w.totalDays / w.tripCount : 0
        var word = w.tripCount >= 6 ? 'Restless' : avg >= 10 ? 'Unhurried' : w.distanceKm >= 15000 ? 'Far-flung'
          : w.totalPlaces >= 40 ? 'Curious' : avg <= 4 ? 'Spontaneous' : 'Wandering'
        k.line(s, 'k', 'Your year in one word')
        var n = k.line(s, 'mega', word, .15)
        n.style.fontSize = '64px'
        n.style.overflowWrap = 'anywhere'
        k.line(s, 'p', 'We looked at every trip. This is the word that stuck.', .4)
      }
    }
  },
  css: [
    '.t-loud { font-family: "Arial Black", "Helvetica Neue", Impact, sans-serif; }',
    '.t-loud .slide { border: 10px solid var(--fg); border-radius: 22px; }',
    '.t-loud .k { font-family: ui-monospace, Consolas, monospace; background: var(--fg); color: var(--bg); align-self: flex-start; padding: 4px 8px; opacity: 1; }',
    '.t-loud .mega { font-size: 116px; text-shadow: 6px 6px 0 var(--a); }',
    '.t-loud .h { text-transform: uppercase; }',
    '.t-loud .cta { border-radius: 0; box-shadow: 5px 5px 0 var(--a); }',
    '.t-loud .stripes { width: 150%; height: 64px; left: -25%; top: 9%; transform: rotate(-10deg); background: repeating-linear-gradient(45deg, var(--a) 0 14px, transparent 14px 28px); }',
    '.t-loud .box { width: 150px; height: 150px; border: 14px solid var(--b); bottom: 12%; right: -40px; animation: loud-spin 16s linear infinite; }',
    '@keyframes loud-spin { to { transform: rotate(360deg); } }'
  ].join('\n')
})
