// 2026 · Neon Nights. Synthwave night, glowing numbers, a moving neon floor.
// Signature: a tap-to-guess quiz ("which trip kept you away longest?") that waits for your answer.
;(window.TrekWrapEditions = window.TrekWrapEditions || []).push({
  year: 2026,
  id: 'neon',
  name: 'Neon Nights',
  tagline: 'Lights down, volume up. Your {year} in travel is ready.',
  palettes: [['#0b0221', '#ff2bd6', '#2de2e6', '#fff'], ['#05061a', '#2de2e6', '#f6f740', '#fff'], ['#12001f', '#9d4edd', '#ff6ec7', '#fff'], ['#000814', '#00f5d4', '#fee440', '#fff']],
  bg: function (p) { return 'radial-gradient(circle at 50% 100%, ' + p[1] + '55, ' + p[0] + ' 62%)' },
  decor: function (d, p, i, k) { k.deco(d, 'horizon'); k.deco(d, 'floor') },
  order: ['intro', 'trips', 'guess', 'days', 'month', 'places', 'distance', 'countries', 'spend', 'personality', 'story', 'summary'],
  slides: {
    guess: {
      hold: true, // no auto-advance: it waits for the guess
      has: function (w) { return w.trips.length >= 2 },
      build: function (s, w, k) {
        var sorted = w.trips.slice().sort(function (a, b) { return b.days - a.days })
        var answer = sorted[0]
        // Up to three choices: the answer plus the next-longest, shown in date order so position gives nothing away.
        var choices = sorted.slice(0, 3).sort(function (a, b) { return String(a.start).localeCompare(String(b.start)) })
        k.line(s, 'k', 'Quick quiz')
        k.line(s, 'h', 'Which trip kept you away the longest?', .1)
        var box = k.el('div', 'quiz rise'); box.style.animationDelay = '.3s'
        var reveal = k.el('p', 'p')
        choices.forEach(function (t) {
          var b = k.el('button', 'quiz-opt', t.title)
          b.addEventListener('click', function (e) {
            e.stopPropagation()
            if (box.classList.contains('answered')) return
            box.classList.add('answered')
            Array.prototype.forEach.call(box.children, function (c, j) { c.classList.add(choices[j] === answer ? 'right' : 'dim') })
            reveal.textContent = (t === answer ? 'Nailed it. ' : 'Not quite. ') + answer.title + ' had you away for ' + k.plural(answer.days, 'day', 'days') + '.'
            setTimeout(k.next, 2600)
          })
          box.appendChild(b)
        })
        s.appendChild(box)
        s.appendChild(reveal)
      }
    }
  },
  css: [
    '.t-neon .mega { background: linear-gradient(180deg, #fff 25%, var(--b)); -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 0 16px var(--a)); }',
    '.t-neon .h { text-shadow: 0 0 14px var(--a); }',
    '.t-neon .k { color: var(--b); opacity: 1; }',
    '.t-neon .months .fill.top { background: var(--b); box-shadow: 0 0 16px var(--b); }',
    '.t-neon .cta { box-shadow: 0 0 22px var(--a); }',
    '.t-neon .floor { left: -50%; right: -50%; bottom: 0; height: 27%; transform: perspective(380px) rotateX(48deg); transform-origin: bottom;',
    '  background-image: linear-gradient(var(--a) 2px, transparent 2px), linear-gradient(90deg, var(--a) 2px, transparent 2px); background-size: 40px 40px;',
    '  -webkit-mask: linear-gradient(transparent, #000 35%); mask: linear-gradient(transparent, #000 35%); opacity: .9; animation: neon-run 1.1s linear infinite; }',
    '.t-neon .horizon { left: 0; right: 0; bottom: 14%; height: 2px; background: var(--b); box-shadow: 0 0 24px 6px var(--b); opacity: .6; }',
    '@keyframes neon-run { to { background-position: 0 40px; } }',
    '.t-neon .quiz { display: flex; flex-direction: column; gap: 10px; margin-top: 8px; z-index: 4; }',
    '.t-neon .quiz-opt { font: inherit; font-size: 17px; font-weight: 800; text-align: left; padding: 14px 16px; border-radius: 12px; cursor: pointer;',
    '  color: var(--fg); background: rgba(255,255,255,.06); border: 2px solid var(--a); box-shadow: 0 0 14px var(--a) inset; transition: opacity .3s, transform .3s; }',
    '.t-neon .quiz-opt:focus-visible { outline: 3px solid var(--b); outline-offset: 2px; }',
    '.t-neon .quiz-opt.right { border-color: var(--b); box-shadow: 0 0 22px var(--b); transform: scale(1.03); }',
    '.t-neon .quiz-opt.dim { opacity: .35; }'
  ].join('\n')
})
