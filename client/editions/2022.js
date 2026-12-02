// 2022 · Neon Nights. Synthwave night, glowing numbers, a moving neon floor.
// Gimmick: ARCADE QUIZ. Guess your own stats (how many trips, the longest one, the busiest month);
// each right answer scores 1000 points, and a HIGH SCORE screen ranks you at the end.
;(function () {
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  var answers = {} // quiz id -> true/false, for this viewing; revisiting a question clears it

  // A multiple-choice question that waits for a tap. choices: [{ label, right }]. reveal(rightGuess) -> text.
  function quiz(id, o) {
    return {
      hold: true,
      has: o.has,
      build: function (s, w, k) {
        delete answers[id]
        var choices = o.choices(w)
        k.line(s, 'k', 'Quiz · 1000 pts')
        k.line(s, 'h', o.question, .1)
        var box = k.el('div', 'quiz rise'); box.style.animationDelay = '.3s'
        var reveal = k.el('p', 'p')
        choices.forEach(function (c) {
          var b = k.el('button', 'quiz-opt', c.label)
          b.addEventListener('click', function (e) {
            e.stopPropagation()
            if (box.classList.contains('answered')) return
            box.classList.add('answered')
            answers[id] = !!c.right
            Array.prototype.forEach.call(box.children, function (x, j) { x.classList.add(choices[j].right ? 'right' : 'dim') })
            reveal.textContent = (c.right ? '+1000. Nailed it. ' : 'Miss! ') + o.reveal(w, k)
            setTimeout(k.next, 2600)
          })
          box.appendChild(b)
        })
        s.appendChild(box)
        s.appendChild(reveal)
      }
    }
  }

  function longestFirst(w) { return w.trips.slice().sort(function (a, b) { return b.days - a.days }) }
  function peak(w) { return w.perMonthDays.indexOf(Math.max.apply(null, w.perMonthDays)) }

  ;(window.TrekWrapEditions = window.TrekWrapEditions || []).push({
    year: 2022,
    id: 'neon',
    name: 'Neon Nights',
    tagline: 'Lights down, volume up. Your {year} in travel is ready.',
    palettes: [['#0b0221', '#ff2bd6', '#2de2e6', '#fff'], ['#05061a', '#2de2e6', '#f6f740', '#fff'], ['#12001f', '#9d4edd', '#ff6ec7', '#fff'], ['#000814', '#00f5d4', '#fee440', '#fff']],
    bg: function (p) { return 'radial-gradient(circle at 50% 100%, ' + p[1] + '55, ' + p[0] + ' 62%)' },
    decor: function (d, p, i, k) { k.deco(d, 'horizon'); k.deco(d, 'floor') },
    order: ['intro', 'qtrips', 'trips', 'guess', 'days', 'qmonth', 'month', 'places', 'distance', 'spend', 'score', 'personality', 'story', 'summary'],
    slides: {
      qtrips: quiz('trips', {
        question: 'How many trips did you take this year?',
        choices: function (w) {
          var n = w.tripCount, set = [n, n + 2, n > 1 ? n - 1 : n + 1]
          return set.sort(function (a, b) { return a - b }).map(function (v) { return { label: String(v), right: v === n } })
        },
        reveal: function (w, k) { return 'You took ' + k.plural(w.tripCount, 'trip', 'trips') + '.' }
      }),
      guess: quiz('longest', {
        has: function (w) { return w.trips.length >= 2 },
        question: 'Which trip kept you away the longest?',
        // The answer plus the next-longest, in date order so position gives nothing away.
        choices: function (w) {
          var sorted = longestFirst(w)
          return sorted.slice(0, 3).sort(function (a, b) { return String(a.start).localeCompare(String(b.start)) })
            .map(function (t) { return { label: t.title, right: t === sorted[0] } })
        },
        reveal: function (w, k) { var a = longestFirst(w)[0]; return a.title + ' had you away for ' + k.plural(a.days, 'day', 'days') + '.' }
      }),
      qmonth: quiz('month', {
        has: function (w) { return !!w.busiestMonth },
        question: 'Which month did you spend the most days away?',
        // The peak, the next busiest months, topped up with quiet ones; shown in calendar order.
        choices: function (w) {
          var p = peak(w)
          var idx = w.perMonthDays.map(function (d, i) { return i }).filter(function (i) { return i !== p })
            .sort(function (a, b) { return w.perMonthDays[b] - w.perMonthDays[a] || Math.abs(a - p) - Math.abs(b - p) })
          return [p, idx[0], idx[1]].sort(function (a, b) { return a - b }).map(function (i) { return { label: MONTHS[i], right: i === p } })
        },
        reveal: function (w, k) { return MONTHS[peak(w)] + ', with ' + k.plural(w.busiestMonth.days, 'day', 'days') + ' away.' }
      }),
      score: {
        build: function (s, w, k) {
          var ids = Object.keys(answers), right = ids.filter(function (i) { return answers[i] }).length
          var pts = right * 1000
          var rank = !ids.length ? 'Insert coin' : right === ids.length ? 'Travel legend' : right * 2 >= ids.length ? 'Frequent flyer' : 'Tourist'
          k.line(s, 'k', 'High score')
          var board = k.el('div', 'board rise'); board.style.animationDelay = '.15s'
          ;[['1ST', 'YOU', pts], ['2ND', 'TRK', Math.max(0, pts - 500)], ['3RD', 'CPU', 500]]
            .sort(function (a, b) { return b[2] - a[2] })
            .forEach(function (r, i) {
              var row = k.el('div', r[1] === 'YOU' ? 'me' : null)
              row.appendChild(k.el('span', null, ['1ST', '2ND', '3RD'][i]))
              row.appendChild(k.el('span', null, r[1]))
              row.appendChild(k.el('b', null, String(r[2]).padStart(5, '0')))
              board.appendChild(row)
            })
          s.appendChild(board)
          k.line(s, 'h', rank, .35)
          k.line(s, 'p', ids.length ? right + ' of ' + ids.length + ' right.' : 'No guesses this time. Replay to play.', .5)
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
      '.t-neon .quiz-opt.dim { opacity: .35; }',
      '.t-neon .board { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; font-family: ui-monospace, Consolas, monospace; font-size: 26px; font-weight: 800; }',
      '.t-neon .board div { display: grid; grid-template-columns: 70px 1fr auto; padding: 6px 12px; border-radius: 8px; }',
      '.t-neon .board .me { color: var(--b); text-shadow: 0 0 12px var(--b); box-shadow: 0 0 0 2px var(--b), 0 0 18px var(--b); animation: neon-blink 1s steps(2) 3; }',
      '@keyframes neon-blink { 50% { opacity: .3; } }'
    ].join('\n')
  })
})()
