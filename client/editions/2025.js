// 2025 · Scrapbook. Cream paper, tilted stickers and tape, highlighter numbers.
// Gimmick: INSTANT PHOTOS. Your big numbers arrive as undeveloped photos; tap one and it develops.
// Also: self-paced (no auto-advance, you flip the pages), and travel clubs instead of a personality.
;(function () {
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches

  // An instant photo that develops into a number when tapped. caption is the handwritten label under it.
  function photo(o) {
    return {
      has: o.has,
      build: function (s, w, k) {
        var v = o.value(w)
        k.line(s, 'k', o.kicker)
        var snap = k.el('button', 'snap rise'); snap.style.animationDelay = '.1s'
        snap.setAttribute('aria-label', 'Undeveloped photo. Tap to develop it.')
        var img = k.el('div', 'img')
        var num = k.el('div', 'num', '0')
        img.appendChild(num)
        img.appendChild(k.el('div', 'unit', o.unit(v)))
        snap.appendChild(img)
        snap.appendChild(k.el('div', 'cap', o.caption(w)))
        s.appendChild(snap)
        var hint = k.line(s, 'hint', 'Tap the photo to develop it', .35)
        var done = false
        function develop() {
          if (done) return
          done = true
          snap.classList.add('dev')
          snap.setAttribute('aria-label', o.kicker + ' ' + v + ' ' + o.unit(v))
          setTimeout(function () { k.countUp(num, v) }, REDUCED ? 0 : 900)
          hint.textContent = o.sub(w, k)
          hint.classList.add('said')
        }
        snap.addEventListener('pointerdown', function (e) { e.stopPropagation() })
        snap.addEventListener('click', function (e) { e.stopPropagation(); develop() })
      }
    }
  }

  ;(window.TrekWrapEditions = window.TrekWrapEditions || []).push({
    year: 2025,
    id: 'paper',
    name: 'Scrapbook',
    tagline: 'Your {year}, glued in page by page. Flip through at your own pace.',
    autoplay: false,
    palettes: [['#f4ecdc', '#ff6b6b', '#4ecdc4', '#1d1d1b'], ['#efe6d2', '#ffd23f', '#3a86ff', '#1d1d1b'], ['#f6efe4', '#06d6a0', '#ef476f', '#1d1d1b'], ['#ece4d4', '#ffbe0b', '#8338ec', '#1d1d1b']],
    decor: function (d, p, i, k) {
      var flip = i % 2
      k.deco(d, 'sticker', 'background:' + p[1] + ';top:-30px;' + (flip ? 'left:-40px' : 'right:-40px') + ';transform:rotate(' + (flip ? -14 : 12) + 'deg)')
      k.deco(d, 'tape', 'top:58px;' + (flip ? 'left:40px' : 'right:40px') + ';transform:rotate(' + (flip ? 8 : -8) + 'deg)')
      k.deco(d, 'sticker', 'background:' + p[2] + ';bottom:-40px;' + (flip ? 'right:-50px' : 'left:-50px') + ';transform:rotate(' + (flip ? 9 : -10) + 'deg)')
      k.deco(d, 'dots', 'bottom:70px;' + (flip ? 'left:-30px' : 'right:-30px'))
    },
    order: ['intro', 'trips', 'days', 'first', 'month', 'places', 'distance', 'spend', 'personality', 'story', 'summary'],
    slides: {
      trips: photo({
        kicker: 'This year you went on',
        value: function (w) { return w.tripCount },
        unit: function (v) { return v === 1 ? 'trip' : 'trips' },
        caption: function (w) { return 'trips · ' + w.year },
        sub: function (w) { return w.tripCount === 1 ? 'One trip, and you made it count.' : 'A new adventure about every ' + Math.max(1, Math.round(52 / w.tripCount)) + ' weeks.' }
      }),
      days: photo({
        kicker: 'You spent',
        value: function (w) { return w.totalDays },
        unit: function (v) { return v === 1 ? 'day away' : 'days away' },
        caption: function () { return 'out of office' },
        sub: function (w) {
          var leap = w.year % 4 === 0 && (w.year % 100 !== 0 || w.year % 400 === 0)
          return 'That\'s ' + Math.round(w.totalDays / (leap ? 366 : 365) * 100) + '% of ' + w.year + ' somewhere else.'
        }
      }),
      places: photo({
        has: function (w) { return w.totalPlaces > 0 },
        kicker: 'You saved',
        value: function (w) { return w.totalPlaces },
        unit: function (v) { return v === 1 ? 'place' : 'places' },
        caption: function () { return 'pins on the map' },
        sub: function (w, k) { return w.mostPlannedTrip ? 'Most planned: ' + w.mostPlannedTrip.title + ', with ' + k.plural(w.mostPlannedTrip.places, 'place', 'places') + '.' : 'Every one of them a maybe.' }
      })
    },
    personalityLabel: 'Welcome to your travel club',
    personality: function (w) {
      var summer = w.perMonthDays[5] + w.perMonthDays[6] + w.perMonthDays[7]
      var winter = w.perMonthDays[11] + w.perMonthDays[0] + w.perMonthDays[1]
      var avg = w.tripCount ? w.totalDays / w.tripCount : 0
      if (w.distanceKm >= 15000) return ['The Long-Haul Club', 'Members measure trips in time zones. You went far, and then further.']
      if (summer >= w.totalDays * 0.5) return ['The Sunchasers', 'Your calendar follows the sun. Half your days away were in high summer.']
      if (winter >= w.totalDays * 0.4) return ['The Snowbirds', 'While everyone else hibernated, you packed a bag.']
      if (avg > 0 && avg <= 4) return ['The City Hoppers', 'In on Friday, out on Monday, with a full camera roll.']
      if (w.totalPlaces >= w.tripCount * 12) return ['The Itinerary Club', 'A pin for every corner. Your plans have plans.']
      return ['The Wanderers', 'No fixed pattern, just a habit of going.']
    },
    css: [
      '.t-paper { font-family: "Trebuchet MS", "Segoe UI", sans-serif; }',
      '.t-paper .k { font-family: "Courier New", monospace; font-weight: 700; opacity: 1; }',
      '.t-paper .mega { align-self: flex-start; background: var(--a); padding: 0 14px; rotate: -3deg; box-shadow: 6px 6px 0 var(--fg); }',
      '.t-paper .h { rotate: -1deg; }',
      '.t-paper .cta { border-radius: 4px; rotate: 2deg; }',
      '.t-paper .sticker { width: 170px; height: 110px; border-radius: 8px; box-shadow: 0 6px 0 rgba(0,0,0,.12); }',
      '.t-paper .tape { width: 120px; height: 30px; background: rgba(255,255,255,.55); box-shadow: 0 1px 3px rgba(0,0,0,.1); }',
      '.t-paper .dots { width: 150px; height: 150px; border-radius: 50%; background: radial-gradient(var(--fg) 2px, transparent 2.5px) 0 0 / 14px 14px; opacity: .25; }',
      // Instant photo: white frame, dark undeveloped square that fades into colour and the number.
      '.t-paper .snap { position: relative; z-index: 4; align-self: flex-start; width: 250px; padding: 14px 14px 0; border: 0; background: #fffdf8; color: var(--fg); font: inherit; cursor: pointer;',
      '  rotate: -3deg; box-shadow: 0 10px 24px rgba(0,0,0,.18), 0 1px 2px rgba(0,0,0,.2); transition: rotate .4s; }',
      '.t-paper .snap:hover { rotate: -1deg; }',
      '.t-paper .snap:focus-visible { outline: 3px solid var(--fg); outline-offset: 4px; }',
      '.t-paper .snap::before { content: ""; position: absolute; top: -12px; left: 50%; width: 96px; height: 26px; margin-left: -48px; background: rgba(255,255,255,.6); rotate: 4deg; box-shadow: 0 1px 3px rgba(0,0,0,.1); }',
      '.t-paper .img { height: 222px; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;',
      '  background: radial-gradient(circle at 30% 30%, #2b2a33, #121116); transition: background-color 2.4s; }',
      '.t-paper .img .num, .t-paper .img .unit { opacity: 0; filter: blur(10px); transition: opacity 1.6s .7s, filter 1.6s .7s; }',
      '.t-paper .img .num { font-size: 92px; font-weight: 900; line-height: 1; letter-spacing: -.04em; }',
      '.t-paper .img .unit { font-size: 20px; font-weight: 800; }',
      '.t-paper .dev .img { background: var(--a); animation: paper-develop 2.4s ease-out both; }',
      '.t-paper .dev .img .num, .t-paper .dev .img .unit { opacity: 1; filter: none; }',
      '@keyframes paper-develop { 0% { background: #121116; filter: sepia(1) brightness(.4); } 50% { filter: sepia(.6) brightness(.9) contrast(.8); } 100% { filter: none; } }',
      '.t-paper .cap { padding: 14px 4px 16px; font-family: "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive; font-size: 19px; text-align: center; }',
      '.t-paper .hint { font-size: 15px; font-weight: 700; opacity: .7; margin-top: 8px; }',
      '.t-paper .hint.said { font-size: 17px; opacity: .92; }',
      '.t-paper.wide .img { height: 200px; }',
      '@media (prefers-reduced-motion: reduce) { .t-paper .dev .img { animation: none; } .t-paper .img, .t-paper .img .num, .t-paper .img .unit { transition: none; } }'
    ].join('\n')
  })
})()
