// 2026 · Afterglow. Grainy black, blurred iridescent light, coral/lime/lavender type, everything centred.
// Signatures: adjective headlines, a "cue the countdown" teaser, collectible flip cards for your top 3 trips,
// ranked lists with dividers, a travel status with an icon, and a "Your Year in Travel" summary card.
// Self-paced with a visible Next button.
;(function () {
  var GRAIN = 'url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxODAiIGhlaWdodD0iMTgwIj48ZmlsdGVyIGlkPSJuIj48ZmVUdXJidWxlbmNlIHR5cGU9ImZyYWN0YWxOb2lzZSIgYmFzZUZyZXF1ZW5jeT0iLjg1IiBudW1PY3RhdmVzPSIyIiBzdGl0Y2hUaWxlcz0ic3RpdGNoIi8+PGZlQ29sb3JNYXRyaXggdmFsdWVzPSIwIDAgMCAwIDEgIDAgMCAwIDAgMSAgMCAwIDAgMCAxICAwIDAgMCAuNTUgMCIvPjwvZmlsdGVyPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbHRlcj0idXJsKCNuKSIvPjwvc3ZnPg==)'
  var RAINBOW = 'conic-gradient(from 90deg, #ff5a5f, #ffcf6e, #3ee07a, #3fa9ff, #8a5cff, #ff5a5f)'
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  function tier(v, tiers) { for (var i = 0; i < tiers.length; i++) if (v >= tiers[i][0]) return tiers[i][1]; return tiers[tiers.length - 1][1] }
  function byDays(w) { return w.trips.slice().sort(function (a, b) { return b.days - a.days }) }
  function topMonths(w, n) {
    return w.perMonthDays.map(function (d, i) { return { name: MONTHS[i], days: d } })
      .filter(function (m) { return m.days > 0 }).sort(function (a, b) { return b.days - a.days }).slice(0, n)
  }
  var STATUS_ICON = { 'Jet-setter': '✈️', 'Slow traveller': '🌙', 'Spontaneous': '⚡', 'Planner': '🗺️', 'Explorer': '🧭' }

  // One collectible card per top trip (#3, #2, #1). Tap flips it to the story behind the numbers.
  function card(n) {
    return {
      has: function (w) { return w.trips.length >= n },
      build: function (s, w, k) {
        var t = byDays(w)[n - 1]
        k.line(s, 'k', '#' + n)
        var stack = k.el('div', 'stack rise'); stack.style.animationDelay = '.1s'
        for (var i = 0; i < 3; i++) stack.appendChild(k.el('div', 'layer'))
        var c = k.el('button', 'tcard')
        c.setAttribute('aria-label', 'Top trip number ' + n + ': ' + t.title + '. Tap to flip.')
        var front = k.el('div', 'face')
        front.appendChild(k.el('div', 'orb', (t.title || '?').trim().charAt(0).toUpperCase()))
        front.appendChild(k.el('div', 't', t.title))
        var stats = k.el('div', 'stats')
        var d1 = k.el('div', null, 'Days away'); d1.appendChild(k.el('b', null, k.fmtNum(t.days))); stats.appendChild(d1)
        var d2 = k.el('div', null, 'Places saved'); d2.appendChild(k.el('b', null, k.fmtNum(t.placeCount || 0))); stats.appendChild(d2)
        front.appendChild(stats)
        var tab = k.el('div', 'tab')
        tab.appendChild(k.el('span', null, w.year + ' WRAPPED'))
        tab.appendChild(k.el('span', null, n === 1 ? 'TOP TRIP' : (n === 2 ? '2ND' : '3RD') + ' TOP TRIP'))
        front.appendChild(tab)
        var back = k.el('div', 'face back')
        back.appendChild(k.el('div', 't', t.title))
        back.appendChild(k.el('p', null, 'You set off on ' + k.fmtDate(t.start) + ' and spent ' + k.plural(t.days, 'day', 'days') + ' away' +
          (t.placeCount ? ', with ' + k.plural(t.placeCount, 'place', 'places') + ' on your list.' : '.')))
        back.appendChild(tab.cloneNode(true))
        c.appendChild(front); c.appendChild(back)
        c.addEventListener('click', function (e) { e.stopPropagation(); c.classList.toggle('flipped') })
        stack.appendChild(c)
        s.appendChild(stack)
        k.line(s, 'hint', 'Tap the card to flip', .4)
      }
    }
  }

  function rankList(rows) {
    var box = document.createElement('div'); box.className = 'rank rise'; box.style.animationDelay = '.25s'
    rows.forEach(function (r, i) {
      var row = document.createElement('div'); if (i === 0) row.className = 'first'
      var num = document.createElement('small'); num.textContent = i + 1; row.appendChild(num)
      var name = document.createElement('span'); name.textContent = r[0]; row.appendChild(name)
      var meta = document.createElement('em'); meta.textContent = r[1]; row.appendChild(meta)
      box.appendChild(row)
    })
    return box
  }

  ;(window.TrekWrapEditions = window.TrekWrapEditions || []).push({
    year: 2026,
    id: 'glow',
    name: 'Afterglow',
    tagline: 'Your {year} in travel is here. Let\'s go back through it.',
    autoplay: false,
    nextButton: true,
    palettes: [['#141414', '#ffcf6e', '#a99bff', '#f59a8f'], ['#121212', '#c9f26b', '#3fa9ff', '#c9f26b'], ['#15131c', '#ff8fb1', '#8a5cff', '#a99bff'], ['#131313', '#ffcf6e', '#3ee07a', '#f59a8f']],
    decor: function (d, p, i, k) {
      var flip = i % 2
      k.deco(d, 'glow', 'top:-120px;left:' + (flip ? '-45%' : '-5%'))
      k.deco(d, 'glow', 'bottom:-130px;left:' + (flip ? '-5%' : '-45%') + ';animation-delay:-5s')
      k.deco(d, 'grain')
    },
    order: ['intro', 'trips', 'days', 'countdown', 'card3', 'card2', 'card1', 'months', 'places', 'distance', 'spend', 'status', 'story', 'summary'],
    personalityLabel: 'Your travel status',
    personality: function (w) {
      var avg = w.tripCount ? w.totalDays / w.tripCount : 0
      if (w.tripCount >= 6) return ['Jet-setter', 'You never stayed put for long. ' + w.tripCount + ' trips, and the next one was always in the works.']
      if (avg >= 10) return ['Slow traveller', 'You settle in. Long stays, deep dives, no rushing.']
      if (avg > 0 && avg <= 4) return ['Spontaneous', 'Short trips, big energy. A free weekend was all you needed.']
      if (w.totalPlaces >= w.tripCount * 12) return ['Planner', 'Every corner pinned, every day mapped. ' + w.totalPlaces + ' places saved.']
      return ['Explorer', 'A bit of everything: new places, new routes, and a few you\'ll be back for.']
    },
    slides: {
      trips: { build: function (s, w, k) {
        k.line(s, 'k', tier(w.tripCount, [[8, 'Unstoppable'], [4, 'Adventurous'], [2, 'On the move'], [1, 'One to remember']]))
        k.countUp(k.line(s, 'mega', '0', .1), w.tripCount)
        k.line(s, 'h', w.tripCount === 1 ? 'trip taken' : 'trips taken', .2)
        k.line(s, 'p', w.tripCount === 1 ? 'Just one, and you made it count.' : 'That\'s a new adventure about every ' + Math.max(1, Math.round(52 / w.tripCount)) + ' weeks.', .45)
      } },
      days: { build: function (s, w, k) {
        var leap = w.year % 4 === 0 && (w.year % 100 !== 0 || w.year % 400 === 0)
        k.line(s, 'k', tier(w.totalDays, [[60, 'Epic'], [30, 'Remarkable'], [14, 'Solid'], [1, 'A good start']]))
        k.countUp(k.line(s, 'mega', '0', .1), w.totalDays)
        k.line(s, 'h', w.totalDays === 1 ? 'day away' : 'days away', .2)
        k.line(s, 'p', 'That\'s ' + Math.round(w.totalDays / (leap ? 366 : 365) * 100) + '% of ' + w.year + ' spent somewhere new.', .45)
      } },
      countdown: { has: function (w) { return w.trips.length >= 2 }, build: function (s, w, k) {
        var h = k.line(s, 'h', '', .1)
        h.appendChild(k.el('span', 'num', k.fmtNum(w.tripCount) + ' '))
        h.appendChild(document.createTextNode('trips filled your year'))
        k.line(s, 'p', 'But one went further than the rest. Cue the countdown.', .4)
      } },
      card3: card(3), card2: card(2), card1: card(1),
      months: { has: function (w) { return w.totalDays > 0 }, build: function (s, w, k) {
        k.line(s, 'h', 'Your top months', .05)
        s.appendChild(rankList(topMonths(w, 5).map(function (m) { return [m.name, k.plural(m.days, 'day', 'days')] })))
      } },
      status: { build: function (s, w, k) {
        k.line(s, 'k', 'Your travel status')
        k.line(s, 'mega', k.persona[0], .1).style.fontSize = '58px'
        var orb = k.el('div', 'status-orb rise', STATUS_ICON[k.persona[0]] || '🧭'); orb.style.animationDelay = '.25s'
        orb.setAttribute('aria-hidden', 'true')
        s.appendChild(orb)
        k.line(s, 'p', k.persona[1], .45)
      } },
      summary: { build: function (s, w, k) {
        k.line(s, 'h', 'Your Year in Travel')
        var art = k.el('div', 'art rise', String(w.year)); art.style.animationDelay = '.1s'
        s.appendChild(art)
        var yr = k.el('div', 'yr rise'); yr.style.animationDelay = '.25s'
        function col(label, items) {
          var c = k.el('div'); c.appendChild(k.el('label', null, label))
          var ol = k.el('ol'); items.forEach(function (x, i) { ol.appendChild(k.el('li', null, (i + 1) + ' ' + x)) }); c.appendChild(ol)
          yr.appendChild(c)
        }
        col('Top trips', byDays(w).slice(0, 5).map(function (t) { return t.title }))
        col('Top months', topMonths(w, 5).map(function (m) { return m.name }))
        function stat(label, v) { var c = k.el('div'); c.appendChild(k.el('label', null, label)); c.appendChild(k.el('div', 'big', v)); yr.appendChild(c) }
        stat('Days away', k.fmtNum(w.totalDays))
        stat('Travel status', k.persona[0])
        s.appendChild(yr)
        var again = k.el('button', 'cta rise', 'Replay')
        again.style.animationDelay = '.45s'
        again.addEventListener('click', function (e) { e.stopPropagation(); k.go(0) })
        s.appendChild(again)
      } }
    },
    css: [
      '.t-glow { font-family: "Arial Black", "Segoe UI Black", system-ui, sans-serif; }',
      '.t-glow .slide { align-items: center; text-align: center; }',
      '.t-glow .k { font-size: 24px; text-transform: none; letter-spacing: -.01em; opacity: 1; }',
      '.t-glow .mega { letter-spacing: -.05em; text-shadow: 0 0 34px color-mix(in srgb, var(--fg) 35%, transparent); overflow-wrap: anywhere; }',
      '.t-glow .h { font-size: 30px; letter-spacing: -.02em; }',
      '.t-glow .h .num { font-size: 40px; }',
      '.t-glow .p, .t-glow .hint, .t-glow .face p, .t-glow label { font-family: system-ui, "Segoe UI", sans-serif; font-weight: 500; }',
      '.t-glow .hint { font-size: 14px; opacity: .8; margin-top: 4px; }',
      '.t-glow .cta { align-self: center; padding: 14px 28px; font-family: system-ui, "Segoe UI", sans-serif; }',
      '.t-glow .brand { left: auto; right: 22px; font-family: system-ui, sans-serif; }',
      '.t-glow .glow { width: 150%; height: 210px; border-radius: 50%; background: ' + RAINBOW + '; filter: blur(36px); opacity: .75; animation: glow-drift 11s ease-in-out infinite alternate; }',
      '@keyframes glow-drift { to { transform: translateX(14%) rotate(9deg) scale(1.12); filter: blur(36px) hue-rotate(70deg); } }',
      '.t-glow .grain { inset: 0; background-image: ' + GRAIN + '; opacity: .2; mix-blend-mode: overlay; }',
      // Ranked list with dividers.
      '.t-glow .rank { width: 100%; margin-top: 10px; text-align: left; }',
      '.t-glow .rank div { display: flex; align-items: baseline; gap: 14px; padding: 12px 2px; font-size: 24px; letter-spacing: -.02em; border-top: 1px solid color-mix(in srgb, var(--fg) 50%, transparent); }',
      '.t-glow .rank div:last-child { border-bottom: 1px solid color-mix(in srgb, var(--fg) 50%, transparent); }',
      '.t-glow .rank div.first { color: #fff; font-size: 30px; border-color: #fff; }',
      '.t-glow .rank small { font-family: system-ui, sans-serif; font-weight: 400; font-size: 20px; min-width: 16px; }',
      '.t-glow .rank em { margin-left: auto; font-style: normal; font-family: system-ui, sans-serif; font-size: 13px; font-weight: 500; opacity: .85; white-space: nowrap; }',
      // Collectible stacked flip card.
      '.t-glow .stack { position: relative; z-index: 4; width: 290px; height: 310px; margin: 4px auto 0; perspective: 1000px; }',
      '.t-glow .stack .layer { position: absolute; inset: 0; border-radius: 24px; }',
      '.t-glow .stack .layer:nth-child(1) { transform: translate(24px, 18px); background: #2a2a2a; }',
      '.t-glow .stack .layer:nth-child(2) { transform: translate(16px, 12px); background: var(--b); }',
      '.t-glow .stack .layer:nth-child(3) { transform: translate(8px, 6px); background: var(--a); }',
      '.t-glow .tcard { position: absolute; inset: 0; border: 0; padding: 0; background: none; color: inherit; font: inherit; cursor: pointer; transform-style: preserve-3d; transition: transform .7s cubic-bezier(.2,.8,.2,1); }',
      '.t-glow .tcard:focus-visible { outline: 3px solid var(--a); outline-offset: 4px; border-radius: 24px; }',
      '.t-glow .tcard.flipped { transform: rotateY(180deg); }',
      '.t-glow .face { position: absolute; inset: 0; border-radius: 24px; background: #0c0c0c; -webkit-backface-visibility: hidden; backface-visibility: hidden; overflow: hidden;',
      '  display: flex; flex-direction: column; justify-content: flex-end; padding: 20px 62px 20px 20px; text-align: left; box-shadow: 0 18px 40px rgba(0,0,0,.5); }',
      '.t-glow .face.back { transform: rotateY(180deg); justify-content: center; }',
      '.t-glow .face .orb { position: absolute; top: 20px; left: 20px; width: 84px; height: 84px; border-radius: 50%; background: ' + RAINBOW + ';',
      '  display: flex; align-items: center; justify-content: center; font-size: 40px; color: #111; box-shadow: 0 0 36px color-mix(in srgb, var(--a) 60%, transparent); }',
      '.t-glow .face .t { font-size: 27px; line-height: 1.05; letter-spacing: -.03em; color: var(--a); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }',
      '.t-glow .face p { font-size: 16px; line-height: 1.45; margin: 10px 0 0; color: #fff; }',
      '.t-glow .face .stats { display: flex; gap: 22px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--a); }',
      '.t-glow .face .stats div { font-family: system-ui, sans-serif; font-size: 11px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--a); }',
      '.t-glow .face .stats b { display: block; font-family: "Arial Black", sans-serif; font-size: 26px; letter-spacing: -.02em; margin-top: 2px; }',
      '.t-glow .tab { position: absolute; top: 0; right: 0; bottom: 0; width: 44px; background: linear-gradient(180deg, var(--a), var(--b)); color: #111;',
      '  writing-mode: vertical-rl; display: flex; justify-content: space-between; align-items: center; padding: 16px 0; font-size: 13px; letter-spacing: .03em; }',
      // Travel status icon.
      '.t-glow .status-orb { width: 150px; height: 150px; border-radius: 50%; margin: 6px 0; display: flex; align-items: center; justify-content: center; font-size: 76px;',
      '  background: radial-gradient(circle, color-mix(in srgb, var(--b) 55%, transparent), transparent 70%); filter: drop-shadow(0 0 22px var(--b)); }',
      // Year in Travel summary.
      '.t-glow .art { width: 100%; height: 110px; border-radius: 14px; background: ' + RAINBOW + '; display: flex; align-items: center; justify-content: center;',
      '  font-size: 56px; letter-spacing: -.04em; color: #111; overflow: hidden; }',
      '.t-glow .yr { width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 10px 18px; text-align: left; margin-top: 4px; }',
      '.t-glow .yr label { display: block; font-size: 13px; opacity: .85; }',
      '.t-glow .yr ol { list-style: none; margin: 4px 0 0; padding: 0; font-size: 15px; line-height: 1.55; }',
      '.t-glow .yr li { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.t-glow .yr .big { font-size: 28px; letter-spacing: -.03em; overflow-wrap: anywhere; }',
      // Desktop landscape: drop the art block and tighten the card so everything fits 540px.
      '.t-glow.wide .art { display: none; }',
      '.t-glow.wide .stack { width: 270px; height: 270px; }'
    ].join('\n')
  })
})()
