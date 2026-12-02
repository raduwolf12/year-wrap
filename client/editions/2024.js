// 2024 · Loud. Flat neon colour, heavy type, hard shadows, hazard stripes.
// Gimmick: SCRATCH CARDS. The big numbers and your word of the year hide under silver foil you scratch off.
// Also: fewer, bigger slides that move fast (5 s), plus "your year in one word".
;(function () {
  function yearWord(w) {
    var avg = w.tripCount ? w.totalDays / w.tripCount : 0
    return w.tripCount >= 6 ? 'Restless' : avg >= 10 ? 'Unhurried' : w.distanceKm >= 15000 ? 'Far-flung'
      : w.totalPlaces >= 40 ? 'Curious' : avg <= 4 ? 'Spontaneous' : 'Wandering'
  }

  // A scratch-off ticket. Scratching (mouse or finger) clears the foil; past half cleared it reveals fully.
  // Enter or Space reveals it too, for keyboards and screen readers.
  function scratch(o) {
    return {
      hold: true, // the 5 s timer would otherwise move on mid-scratch
      build: function (s, w, k) {
        var prizeText = o.prize(w)
        k.line(s, 'k', o.kicker)
        var t = k.el('div', 'ticket rise' + (o.small ? ' small' : '')); t.style.animationDelay = '.1s'
        t.tabIndex = 0
        t.setAttribute('role', 'button')
        t.setAttribute('aria-label', 'Scratch card. Scratch it, or press Enter, to reveal.')
        t.appendChild(k.el('div', 'prize', prizeText))
        t.appendChild(k.el('div', 'unit', o.unit(w)))
        var cv = k.el('canvas', 'foil'); t.appendChild(cv)
        s.appendChild(t)
        var hint = k.line(s, 'p', 'Scratch the card', .3)
        var ctx = cv.getContext('2d'), done = false, last = null, moves = 0

        requestAnimationFrame(function () {
          cv.width = t.offsetWidth || 300; cv.height = t.offsetHeight || 160
          var g = ctx.createLinearGradient(0, 0, cv.width, cv.height)
          g.addColorStop(0, '#bdbdbd'); g.addColorStop(.45, '#f2f2f2'); g.addColorStop(.55, '#9e9e9e'); g.addColorStop(1, '#d6d6d6')
          ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height)
          ctx.fillStyle = 'rgba(0,0,0,.08)'
          for (var x = -cv.height; x < cv.width; x += 22) { ctx.beginPath(); ctx.moveTo(x, cv.height); ctx.lineTo(x + cv.height, 0); ctx.lineTo(x + cv.height + 9, 0); ctx.lineTo(x + 9, cv.height); ctx.fill() }
          ctx.fillStyle = '#555'; ctx.font = '900 22px "Arial Black", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText('SCRATCH HERE', cv.width / 2, cv.height / 2)
          ctx.globalCompositeOperation = 'destination-out'
          ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 38
        })

        // Pointer position in canvas pixels; the ratio works whatever CSS zoom the card is shown at.
        function at(e) {
          var r = cv.getBoundingClientRect()
          return { x: (e.clientX - r.left) / r.width * cv.width, y: (e.clientY - r.top) / r.height * cv.height }
        }
        function cleared() {
          var d = ctx.getImageData(0, 0, cv.width, cv.height).data, clear = 0, all = 0
          for (var i = 3; i < d.length; i += 64) { all++; if (d[i] < 128) clear++ }
          return clear / all
        }
        function reveal() {
          if (done) return
          done = true
          t.classList.add('done')
          t.setAttribute('aria-label', o.kicker + ': ' + prizeText + ' ' + o.unit(w))
          hint.textContent = o.sub(w, k)
        }
        cv.addEventListener('pointerdown', function (e) {
          e.stopPropagation()
          if (done) return
          last = at(e)
          try { cv.setPointerCapture(e.pointerId) } catch (_e) {}
          ctx.beginPath(); ctx.arc(last.x, last.y, 19, 0, Math.PI * 2); ctx.fill()
        })
        cv.addEventListener('pointermove', function (e) {
          if (!last || done) return
          var p = at(e)
          ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke()
          last = p
          if (++moves % 8 === 0 && cleared() > .5) reveal()
        })
        cv.addEventListener('pointerup', function () { last = null; if (!done && cleared() > .5) reveal() })
        cv.addEventListener('click', function (e) { e.stopPropagation() })
        t.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); reveal() }
        })
      }
    }
  }

  ;(window.TrekWrapEditions = window.TrekWrapEditions || []).push({
    year: 2024,
    id: 'loud',
    name: 'Loud',
    tagline: 'No filler. Just your {year}, turned all the way up.',
    durationMs: 5000,
    palettes: [['#d7ff00', '#000', '#ff3d00', '#000'], ['#000', '#d7ff00', '#fff', '#fff'], ['#ff3d00', '#000', '#fff', '#000'], ['#f2f2f2', '#2b2bff', '#ff3d00', '#000'], ['#2b2bff', '#d7ff00', '#fff', '#fff']],
    // Decorations never take the text colour, so text on top of them stays readable.
    decor: function (d, p, i, k) {
      k.deco(d, 'stripes', 'color:' + (p[1] === p[3] ? p[2] : p[1]))
      k.deco(d, 'box', 'color:' + (p[2] === p[3] ? p[1] : p[2]))
    },
    order: ['intro', 'trips', 'days', 'word', 'top', 'personality', 'story', 'summary'],
    slides: {
      trips: scratch({
        kicker: 'Trips this year',
        prize: function (w) { return w.tripCount },
        unit: function (w) { return w.tripCount === 1 ? 'TRIP' : 'TRIPS' },
        sub: function (w) { return w.tripCount === 1 ? 'One trip. Made it count.' : 'A new adventure every ' + Math.max(1, Math.round(52 / w.tripCount)) + ' weeks.' }
      }),
      days: scratch({
        kicker: 'Days away',
        prize: function (w) { return w.totalDays },
        unit: function (w) { return w.totalDays === 1 ? 'DAY OUT OF OFFICE' : 'DAYS OUT OF OFFICE' },
        sub: function (w) {
          var leap = w.year % 4 === 0 && (w.year % 100 !== 0 || w.year % 400 === 0)
          return Math.round(w.totalDays / (leap ? 366 : 365) * 100) + '% of ' + w.year + '. Loud.'
        }
      }),
      word: scratch({
        small: true,
        kicker: 'Your year in one word',
        prize: yearWord,
        unit: function () { return 'WORD OF THE YEAR' },
        sub: function () { return 'We looked at every trip. This is the word that stuck.' }
      })
    },
    css: [
      '.t-loud { font-family: "Arial Black", "Helvetica Neue", Impact, sans-serif; }',
      '.t-loud .slide { border: 10px solid var(--fg); border-radius: 22px; }',
      '.t-loud .k { font-family: ui-monospace, Consolas, monospace; background: var(--fg); color: var(--bg); align-self: flex-start; padding: 4px 8px; opacity: 1; }',
      '.t-loud .mega { font-size: 116px; text-shadow: 6px 6px 0 var(--a); }',
      '.t-loud .h { text-transform: uppercase; }',
      '.t-loud .cta { border-radius: 0; box-shadow: 5px 5px 0 var(--a); }',
      '.t-loud .stripes { width: 150%; height: 64px; left: -25%; top: 9%; transform: rotate(-10deg); background: repeating-linear-gradient(45deg, currentColor 0 14px, transparent 14px 28px); }',
      '.t-loud .box { width: 150px; height: 150px; border: 14px solid currentColor; bottom: 12%; right: -40px; animation: loud-spin 16s linear infinite; }',
      '@keyframes loud-spin { to { transform: rotate(360deg); } }',
      // Scratch ticket: hard-shadowed card, foil canvas on top.
      '.t-loud .ticket { position: relative; z-index: 4; align-self: flex-start; min-width: 290px; max-width: 100%; padding: 16px 24px 18px; background: var(--fg); color: var(--bg);',
      '  border: 4px dashed var(--bg); outline: 4px solid var(--fg); box-shadow: 9px 9px 0 var(--a); rotate: -2deg; }',
      '.t-loud .ticket:focus-visible { outline-color: var(--b); }',
      '.t-loud .prize { font-size: 104px; font-weight: 900; line-height: 1; letter-spacing: -.04em; overflow-wrap: anywhere; }',
      '.t-loud .ticket.small .prize { font-size: 46px; padding: 18px 0 6px; }',
      '.t-loud .unit { font-family: ui-monospace, Consolas, monospace; font-size: 14px; font-weight: 800; letter-spacing: .08em; margin-top: 6px; }',
      '.t-loud .foil { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; touch-action: none; transition: opacity .45s; }',
      '.t-loud .ticket.done .foil { opacity: 0; pointer-events: none; }',
      '.t-loud .ticket.done .prize { animation: loud-pop .5s cubic-bezier(.2,1.6,.4,1); }',
      '@keyframes loud-pop { from { transform: scale(.7); } }'
    ].join('\n')
  })
})()
