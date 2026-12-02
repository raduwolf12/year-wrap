// 2025 · Scrapbook. Cream paper, tilted stickers and tape, highlighter numbers.
// Signature: self-paced (no auto-advance, you flip the pages), and travel clubs instead of a personality.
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
  order: ['intro', 'trips', 'days', 'first', 'month', 'places', 'countries', 'spend', 'personality', 'story', 'summary'],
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
    '.t-paper .dots { width: 150px; height: 150px; border-radius: 50%; background: radial-gradient(var(--fg) 2px, transparent 2.5px) 0 0 / 14px 14px; opacity: .25; }'
  ].join('\n')
})
