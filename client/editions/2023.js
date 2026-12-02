// 2023 · Golden Hour. Retro gradient sky, a striped setting sun, italic serif.
// Signature: "your seasons", days away split into winter, spring, summer and autumn.
;(window.TrekWrapEditions = window.TrekWrapEditions || []).push({
  year: 2023,
  id: 'sunset',
  name: 'Golden Hour',
  tagline: 'Pour something cold. Here is your {year}, in warm light.',
  palettes: [['#2d0b4e', '#ff6a3d', '#ffd166', '#fff'], ['#ff7e5f', '#feb47b', '#fff3b0', '#3a0d2e'], ['#0f2a5c', '#c6426e', '#ffb36b', '#fff'], ['#5b1a4d', '#f0784a', '#ffe08a', '#fff']],
  bg: function (p) { return 'linear-gradient(180deg, ' + p[0] + ' 30%, ' + p[1] + ')' },
  decor: function (d, p, i, k) { k.deco(d, 'sun') },
  order: ['intro', 'trips', 'days', 'seasons', 'first', 'top', 'places', 'spend', 'personality', 'story', 'summary'],
  slides: {
    seasons: {
      has: function (w) { return w.totalDays > 0 },
      build: function (s, w, k) {
        var m = w.perMonthDays
        var seasons = [['Winter', m[11] + m[0] + m[1]], ['Spring', m[2] + m[3] + m[4]], ['Summer', m[5] + m[6] + m[7]], ['Autumn', m[8] + m[9] + m[10]]]
        var top = seasons.reduce(function (a, b) { return b[1] > a[1] ? b : a })
        var max = Math.max(1, top[1])
        k.line(s, 'k', 'Your season')
        k.line(s, 'h', 'You were a ' + top[0].toLowerCase() + ' traveller', .1).style.fontSize = '38px'
        var box = k.el('div', 'seasons rise'); box.style.animationDelay = '.3s'
        seasons.forEach(function (x) {
          var row = k.el('div', 'season')
          row.appendChild(k.el('span', null, x[0]))
          var bar = k.el('i'); bar.style.width = Math.max(2, Math.round(x[1] / max * 100)) + '%'
          if (x === top) bar.className = 'top'
          row.appendChild(bar)
          row.appendChild(k.el('small', null, k.plural(x[1], 'day', 'days')))
          box.appendChild(row)
        })
        s.appendChild(box)
      }
    }
  },
  css: [
    '.t-sunset { font-family: Georgia, "Times New Roman", serif; }',
    '.t-sunset .h, .t-sunset .mega { font-style: italic; }',
    '.t-sunset .mega { font-weight: 700; letter-spacing: -.02em; }',
    '.t-sunset .k { font-family: ui-monospace, Consolas, monospace; }',
    '.t-sunset .sun { width: 320px; height: 320px; border-radius: 50%; left: 50%; bottom: -130px; background: linear-gradient(var(--b), var(--a));',
    '  transform: translateX(-50%); animation: sunset-rise 1.4s cubic-bezier(.2,.8,.2,1) both;',
    '  -webkit-mask: linear-gradient(#000 42%, transparent 42%), repeating-linear-gradient(#000 0 13px, transparent 13px 21px);',
    '  mask: linear-gradient(#000 42%, transparent 42%), repeating-linear-gradient(#000 0 13px, transparent 13px 21px); }',
    '@keyframes sunset-rise { from { transform: translate(-50%, 90px); opacity: 0; } }',
    '.t-sunset .seasons { display: flex; flex-direction: column; gap: 12px; margin-top: 10px; }',
    '.t-sunset .season { display: grid; grid-template-columns: 70px 1fr auto; align-items: center; gap: 10px; font-weight: 700; }',
    '.t-sunset .season i { height: 12px; border-radius: 6px; background: color-mix(in srgb, currentColor 35%, transparent); }',
    '.t-sunset .season i.top { background: currentColor; }',
    '.t-sunset .season small { font-size: 13px; opacity: .8; }'
  ].join('\n')
})
