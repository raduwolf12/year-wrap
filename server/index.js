// Year Wrap — built plugin entry, runs in an isolated child process.
const { definePlugin } = require('trek-plugin-sdk')

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_MS = 86400000

function json(status, obj) {
  return { status, headers: { 'content-type': 'application/json' }, body: JSON.stringify(obj) }
}

// Optional ctx namespaces / addons can be missing or disabled — never let one
// of them fail the whole wrap. The thunk also catches a synchronous throw.
async function attempt(fn, fallback) {
  try { return await fn() } catch (_e) { return fallback }
}

function parseDay(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(s)) return null
  const t = Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))
  return Number.isNaN(t) ? null : t
}

// Whole days of [start, end] (inclusive) that fall inside `year`, plus the
// per-month split. Returns null when the trip has no usable dates.
function overlapWithYear(trip, year) {
  const start = parseDay(trip.start_date)
  const end = parseDay(trip.end_date) ?? start
  if (start == null) return null
  const yStart = Date.UTC(year, 0, 1)
  const yEnd = Date.UTC(year, 11, 31)
  const from = Math.max(start, yStart)
  const to = Math.min(end, yEnd)
  if (to < from) return null
  const perMonth = new Array(12).fill(0)
  for (let t = from; t <= to; t += DAY_MS) perMonth[new Date(t).getUTCMonth()]++
  return { days: Math.round((to - from) / DAY_MS) + 1, perMonth, firstMonth: new Date(from).getUTCMonth() }
}

function haversineKm(a, b) {
  const R = 6371
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

// Run `fn` over `items` a few at a time — the host rate-limits ctx.* calls
// (burst 60, 20/s), so a year with many trips must not fan out unbounded.
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length)
  let next = 0
  async function worker() {
    while (next < items.length) {
      const i = next++
      out[i] = await fn(items[i], i)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
  return out
}

function tripYears(trips) {
  const years = new Set()
  for (const t of trips) {
    for (const s of [t.start_date, t.end_date]) {
      const d = parseDay(s)
      if (d != null) years.add(new Date(d).getUTCFullYear())
    }
  }
  return [...years].sort((a, b) => b - a)
}

async function buildWrap(ctx, year) {
  const allTrips = (await ctx.trips.listMine()) || []
  const years = tripYears(allTrips)

  const inYear = []
  for (const trip of allTrips) {
    const o = overlapWithYear(trip, year)
    if (o) inYear.push({ trip, ...o })
  }
  inYear.sort((a, b) => parseDay(a.trip.start_date) - parseDay(b.trip.start_date))

  // Places per trip (the trip's place pool, not the itinerary).
  const placesByTrip = await mapLimit(inYear, 4, (t) =>
    attempt(() => ctx.trips.getPlaces(t.trip.id), []))

  const tripCards = inYear.map((t, i) => {
    const places = (placesByTrip[i] || []).filter((p) => num(p.lat) != null && num(p.lng) != null)
    const centroid = places.length
      ? {
          lat: places.reduce((s, p) => s + num(p.lat), 0) / places.length,
          lng: places.reduce((s, p) => s + num(p.lng), 0) / places.length,
        }
      : null
    return {
      id: t.trip.id,
      title: t.trip.title || t.trip.name || `Trip ${t.trip.id}`,
      start: t.trip.start_date || null,
      end: t.trip.end_date || null,
      days: t.days,
      placeCount: (placesByTrip[i] || []).length,
      centroid,
    }
  })

  // Approximate distance travelled: great-circle hops between the trips'
  // place centroids in chronological order. Clearly an estimate.
  let distanceKm = 0
  const located = tripCards.filter((t) => t.centroid)
  for (let i = 1; i < located.length; i++) distanceKm += haversineKm(located[i - 1].centroid, located[i].centroid)

  const perMonthDays = new Array(12).fill(0)
  const perMonthTrips = new Array(12).fill(0)
  for (const t of inYear) {
    t.perMonth.forEach((d, m) => { perMonthDays[m] += d })
    perMonthTrips[t.firstMonth]++
  }
  const busiestIdx = perMonthDays.some((d) => d > 0) ? perMonthDays.indexOf(Math.max(...perMonthDays)) : -1

  const longest = tripCards.reduce((best, t) => (!best || t.days > best.days ? t : best), null)
  const mostPlaces = tripCards.reduce((best, t) => (!best || t.placeCount > best.placeCount ? t : best), null)

  // Spending: grouped per currency — no FX conversion, so nothing is invented.
  const yearTripIds = new Set(tripCards.map((t) => t.id))
  const costItems = await attempt(() => ctx.costs.listMine(), [])
  const spend = {}
  const spendByTrip = {}
  for (const item of costItems || []) {
    const tripId = item.trip_id ?? item.tripId
    if (!yearTripIds.has(tripId)) continue
    const amount = num(item.total_price)
    if (amount == null) continue
    const cur = item.currency || 'EUR'
    spend[cur] = (spend[cur] || 0) + amount
    const key = `${tripId}|${cur}`
    spendByTrip[key] = (spendByTrip[key] || 0) + amount
  }
  const spendList = Object.entries(spend)
    .map(([currency, total]) => ({ currency, total: Math.round(total * 100) / 100 }))
    .sort((a, b) => b.total - a.total)
  let priciest = null
  for (const [key, total] of Object.entries(spendByTrip)) {
    const [tripId, currency] = key.split('|')
    if (!priciest || total > priciest.total) {
      const t = tripCards.find((c) => String(c.id) === tripId)
      priciest = { title: t ? t.title : 'Trip', currency, total: Math.round(total * 100) / 100 }
    }
  }

  // Atlas: countries the user has marked visited (all time — it carries no year).
  const visited = await attempt(() => ctx.atlas.visited(), null)
  let countriesVisited = null
  if (visited) {
    const list = Array.isArray(visited) ? visited : visited.countries || []
    countriesVisited = list.length
  }

  const totalDays = tripCards.reduce((s, t) => s + t.days, 0)
  const totalPlaces = tripCards.reduce((s, t) => s + t.placeCount, 0)

  return {
    year,
    availableYears: years,
    tripCount: tripCards.length,
    totalDays,
    totalPlaces,
    distanceKm: Math.round(distanceKm),
    countriesVisited,
    busiestMonth: busiestIdx >= 0 ? { name: MONTHS[busiestIdx], days: perMonthDays[busiestIdx] } : null,
    perMonthDays,
    perMonthTrips,
    longestTrip: longest ? { title: longest.title, days: longest.days } : null,
    mostPlannedTrip: mostPlaces && mostPlaces.placeCount ? { title: mostPlaces.title, places: mostPlaces.placeCount } : null,
    spend: spendList,
    priciestTrip: priciest,
    trips: tripCards.map(({ centroid, ...rest }) => rest),
  }
}

function storyPrompt(w) {
  const facts = [
    `Year: ${w.year}`,
    `Trips: ${w.tripCount}`,
    `Days away: ${w.totalDays}`,
    `Places saved: ${w.totalPlaces}`,
    w.distanceKm ? `Approx. distance between trips: ${w.distanceKm} km` : null,
    w.busiestMonth ? `Busiest month: ${w.busiestMonth.name} (${w.busiestMonth.days} days)` : null,
    w.longestTrip ? `Longest trip: ${w.longestTrip.title} (${w.longestTrip.days} days)` : null,
    w.spend.length ? `Spending: ${w.spend.map((s) => `${s.total} ${s.currency}`).join(', ')}` : null,
    `Trip names: ${w.trips.map((t) => t.title).join('; ')}`,
  ].filter(Boolean).join('\n')
  return `Write a warm, upbeat travel year-in-review of 3 to 4 sentences in plain text, using only these facts. No emoji, no lists, no invented details.\n\n${facts}`
}

module.exports = definePlugin({
  async onLoad(ctx) {
    await ctx.db.migrate(
      '001_story_cache',
      'CREATE TABLE IF NOT EXISTS story_cache (user_id INTEGER NOT NULL, year INTEGER NOT NULL, sig TEXT NOT NULL, story TEXT NOT NULL, PRIMARY KEY (user_id, year))'
    )
    ctx.log.info('year-wrap loaded')
  },

  // GDPR: the only personal data this plugin stores is the cached story.
  async deleteUserData({ userId }, ctx) {
    await ctx.db.exec('DELETE FROM story_cache WHERE user_id = ?', userId)
  },
  async exportUserData({ userId }, ctx) {
    return { stories: await ctx.db.query('SELECT year, story FROM story_cache WHERE user_id = ?', userId) }
  },

  routes: [
    {
      method: 'GET', path: '/wrap', auth: true,
      async handler(req, ctx) {
        const year = Number(req.query.year) || new Date().getUTCFullYear()
        if (!Number.isInteger(year) || year < 1970 || year > 2200) return json(400, { error: 'invalid year' })
        try {
          return json(200, await buildWrap(ctx, year))
        } catch (e) {
          ctx.log.error('wrap failed', { message: e && e.message })
          return json(500, { error: (e && e.message) || 'could not build the wrap' })
        }
      },
    },
    {
      method: 'POST', path: '/story', auth: true,
      async handler(req, ctx) {
        const year = Number(req.body && req.body.year)
        if (!Number.isInteger(year) || year < 1970 || year > 2200) return json(400, { error: 'invalid year' })
        if (!req.user) return json(401, { error: 'sign in required' })
        try {
          // Page load: show a previously written summary, never spend AI budget.
          if (req.body && req.body.cacheOnly) {
            const rows = await ctx.db.query('SELECT story FROM story_cache WHERE user_id = ? AND year = ?', req.user.id, year)
            return json(200, { story: rows[0] ? rows[0].story : null, cached: true })
          }
          const wrap = await buildWrap(ctx, year)
          if (!wrap.tripCount) return json(200, { story: null })
          // The stats are recomputed server-side; the cache key changes
          // whenever they do, so a stale story is never served.
          const sig = `${wrap.tripCount}:${wrap.totalDays}:${wrap.totalPlaces}:${wrap.trips.map((t) => t.id).join(',')}`
          const regenerate = !!(req.body && req.body.regenerate)
          if (!regenerate) {
            const rows = await ctx.db.query('SELECT sig, story FROM story_cache WHERE user_id = ? AND year = ?', req.user.id, year)
            if (rows[0] && rows[0].sig === sig) return json(200, { story: rows[0].story, cached: true })
          }
          const { text } = await ctx.ai.complete(storyPrompt(wrap))
          const story = String(text || '').trim().slice(0, 1200)
          if (!story) return json(200, { story: null })
          await ctx.db.exec(
            'INSERT OR REPLACE INTO story_cache (user_id, year, sig, story) VALUES (?, ?, ?, ?)',
            req.user.id, year, sig, story
          )
          return json(200, { story, cached: false })
        } catch (e) {
          // AI may be unconfigured or over budget — the stats still work without it.
          return json(200, { story: null, error: (e && e.message) || 'summary unavailable' })
        }
      },
    },
  ],
})
