// 2023 · Golden Hour. Retro gradient sky, a striped setting sun, italic serif.
// Gimmick: POSTCARDS. Your trips arrive in date order as a stack of postcards: tap to flip one over,
// tap again to send it off and see the next.
// Also: "your seasons", days away split into winter, spring, summer and autumn.
;(window.TrekWrapEditions = window.TrekWrapEditions || []).push({
  year: 2023,
  id: 'sunset',
  name: 'Golden Hour',
  tagline: 'Pour something cold. Here is your {year}, in warm light.',
  palettes: [['#2d0b4e', '#ff6a3d', '#ffd166', '#fff'], ['#ff7e5f', '#feb47b', '#fff3b0', '#3a0d2e'], ['#0f2a5c', '#c6426e', '#ffb36b', '#fff'], ['#5b1a4d', '#f0784a', '#ffe08a', '#fff']],
  bg: function (p) { return 'linear-gradient(180deg, ' + p[0] + ' 30%, ' + p[1] + ')' },
  decor: function (d, p, i, k) { k.deco(d, 'sun') },
  order: ['intro', 'trips', 'days', 'seasons', 'postcards', 'top', 'places', 'spend', 'personality', 'story', 'summary'],
  slides: {
    postcards: {
      hold: true, // waits while you go through the stack
      has: function (w) { return w.trips.length >= 1 },
      build: function (s, w, k) {
        var trips = w.trips.slice(0, 6), n = trips.length, cur = 0
        var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
        k.line(s, 'k', 'Your year in postcards')
        var deck = k.el('button', 'deck rise'); deck.style.animationDelay = '.1s'
        var cards = trips.map(function (t, i) {
          var pc = k.el('div', 'pc')
          pc.style.zIndex = String(n - i)
          pc.style.setProperty('--r', (i % 2 ? 3 : -3) + 'deg')
          var inner = k.el('div', 'pc-in')
          var front = k.el('div', 'pc-f')
          front.appendChild(k.el('small', null, 'Greetings from'))
          front.appendChild(k.el('b', null, t.title))
          var back = k.el('div', 'pc-b')
          back.appendChild(k.el('p', null, k.plural(t.days, 'day', 'days') + ' away from ' + k.fmtDate(t.start) +
            (t.placeCount ? ', ' + k.plural(t.placeCount, 'place', 'places') + ' on the list' : '') + '. Wish you were here!'))
          var side = k.el('div', 'pc-side')
          side.appendChild(k.el('div', 'stamp', String(w.year)))
          side.appendChild(k.el('div', 'mark', t.start ? MON[+t.start.slice(5, 7) - 1] : String(w.year)))
          for (var j = 0; j < 3; j++) side.appendChild(k.el('i'))
          back.appendChild(side)
          inner.appendChild(front); inner.appendChild(back); pc.appendChild(inner)
          deck.appendChild(pc)
          return pc
        })
        s.appendChild(deck)
        var hint = k.line(s, 'hint', '', .35)
        function label() {
          var flipped = cards[cur].classList.contains('flipped')
          hint.textContent = (flipped ? (cur < n - 1 ? 'Tap to send it off' : 'That\'s the whole stack') : 'Tap to flip it over') + ' · ' + (cur + 1) + ' of ' + n
          deck.setAttribute('aria-label', 'Postcard ' + (cur + 1) + ' of ' + n + ' from ' + trips[cur].title + '. ' +
            (flipped ? cards[cur].querySelector('p').textContent : 'Tap to flip it over.'))
        }
        deck.addEventListener('pointerdown', function (e) { e.stopPropagation() })
        deck.addEventListener('click', function (e) {
          e.stopPropagation()
          var top = cards[cur]
          if (!top.classList.contains('flipped')) top.classList.add('flipped')
          else if (cur < n - 1) { top.classList.add('gone'); cur++ }
          label()
        })
        label()
      }
    },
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
    '.t-sunset .season small { font-size: 13px; opacity: .8; }',
    // Postcard stack: landscape cards, sunset front, cream back with stamp and postmark.
    '.t-sunset .deck { position: relative; z-index: 4; width: 330px; height: 220px; margin: 8px auto 0; border: 0; padding: 0; background: none; font: inherit; color: inherit; cursor: pointer; perspective: 1100px; }',
    '.t-sunset .deck:focus-visible { outline: 3px solid var(--b); outline-offset: 8px; border-radius: 10px; }',
    '.t-sunset .pc { position: absolute; inset: 0; transform: rotate(var(--r)); transition: transform .7s cubic-bezier(.3,.7,.3,1), opacity .5s; }',
    '.t-sunset .pc.gone { transform: translate(-130%, -40px) rotate(-24deg); opacity: 0; pointer-events: none; }',
    '.t-sunset .pc-in { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .7s cubic-bezier(.2,.8,.2,1); }',
    '.t-sunset .pc.flipped .pc-in { transform: rotateY(180deg); }',
    '.t-sunset .pc-f, .t-sunset .pc-b { position: absolute; inset: 0; border-radius: 8px; -webkit-backface-visibility: hidden; backface-visibility: hidden; overflow: hidden; box-shadow: 0 14px 28px rgba(0,0,0,.35); }',
    '.t-sunset .pc-f { display: flex; flex-direction: column; justify-content: center; padding: 18px 22px; text-align: left; color: #fff; border: 8px solid #fff8ea;',
    '  background: repeating-linear-gradient(180deg, transparent 0 58%, rgba(255,255,255,.18) 58% 61%), linear-gradient(180deg, #3a0d5c, var(--a) 70%, var(--b)); }',
    '.t-sunset .pc-f small { font-family: ui-monospace, Consolas, monospace; font-size: 12px; letter-spacing: .2em; text-transform: uppercase; }',
    '.t-sunset .pc-f b { font-size: 36px; line-height: 1.02; font-style: italic; text-shadow: 3px 3px 0 rgba(0,0,0,.3); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }',
    '.t-sunset .pc-b { transform: rotateY(180deg); display: grid; grid-template-columns: 1fr 104px; gap: 14px; padding: 18px; background: #fff8ea; color: #3a2a1a; text-align: left; }',
    '.t-sunset .pc-b p { margin: 0; font-style: italic; font-size: 17px; line-height: 1.45; padding-right: 14px; border-right: 1px solid #c9b79c; align-self: center; }',
    '.t-sunset .pc-side { position: relative; display: flex; flex-direction: column; gap: 14px; }',
    '.t-sunset .pc-side i { height: 1px; background: #c9b79c; }',
    '.t-sunset .stamp { align-self: flex-end; width: 56px; height: 66px; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 6px; font-family: ui-monospace, Consolas, monospace; font-size: 12px; font-weight: 700; color: #fff;',
    '  background: linear-gradient(var(--b), var(--a)); outline: 3px dotted #fff8ea; outline-offset: -3px; box-shadow: 0 0 0 1px #c9b79c; }',
    '.t-sunset .mark { position: absolute; top: 24px; right: 34px; width: 58px; height: 58px; border-radius: 50%; border: 2px solid rgba(58,42,26,.55); color: rgba(58,42,26,.7); rotate: -16deg;',
    '  display: flex; align-items: center; justify-content: center; font-family: ui-monospace, Consolas, monospace; font-size: 13px; font-weight: 700; }',
    '.t-sunset .hint { font-family: ui-monospace, Consolas, monospace; font-size: 13px; opacity: .85; text-align: center; margin-top: 10px; }',
    '@media (prefers-reduced-motion: reduce) { .t-sunset .pc, .t-sunset .pc-in { transition: none; } }'
  ].join('\n')
})
