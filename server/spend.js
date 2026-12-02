// Spending for the wrap.
// 1. Each budget item is counted in its trip's currency the way TREK does it
//    (client/src/hooks/useExchangeRates.ts bookedInTrip / tripAmountOf): amount / exchange_rate, where
//    the rate is item-currency units per trip-currency unit. A foreign item whose rate is 1 was never
//    frozen; TREK converts those at today's rate, and so do we when the host's rates are available.
// 2. The main currency is the one most of the year's trips are set to. Totals in other currencies
//    (another trip's currency, or an item no rate converts) are folded into it at today's rate, so the
//    slide shows one number. Whatever can't be converted stays a separate line; nothing is guessed.
function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}
const round2 = (n) => Math.round(n * 100) / 100
const up = (c, fallback) => String(c || fallback || 'EUR').toUpperCase()

// items: rows from ctx.costs.listMine(); trips: [{ id, title, currency }] for the year;
// fx: { BASE: { QUOTE: units of QUOTE per 1 BASE } } from ctx.rates.get(BASE), any of them may be missing.
function sumSpend(items, trips, fx) {
  fx = fx || {}
  // amount in `from` -> amount in `to`, or null when there's no rate.
  function live(amount, from, to) {
    if (from === to) return amount
    const r = fx[to] && num(fx[to][from])
    if (r > 0) return amount / r
    const r2 = fx[from] && num(fx[from][to])
    return r2 > 0 ? amount * r2 : null
  }

  const byId = new Map(trips.map((t) => [String(t.id), t]))
  const perTrip = {} // trip id -> { CUR: amount }
  const todaysRate = new Set() // currencies we converted at today's rate (for the slide's note)
  for (const item of items || []) {
    const trip = byId.get(String(item.trip_id ?? item.tripId))
    if (!trip) continue
    const amount = num(item.total_price)
    if (amount == null) continue
    const tripCur = up(trip.currency)
    const itemCur = up(item.currency, tripCur)
    const rate = num(item.exchange_rate)
    let value = amount, cur = itemCur
    if (itemCur !== tripCur) {
      if (rate != null && rate > 0 && rate !== 1) { value = amount / rate; cur = tripCur } else {
        const v = live(amount, itemCur, tripCur)
        if (v != null) { value = v; cur = tripCur; todaysRate.add(itemCur) }
      }
    }
    const t = (perTrip[trip.id] = perTrip[trip.id] || {})
    t[cur] = (t[cur] || 0) + value
  }

  const totals = {}
  for (const t of Object.values(perTrip)) for (const [cur, v] of Object.entries(t)) totals[cur] = (totals[cur] || 0) + v
  const curs = Object.keys(totals)
  if (!curs.length) return { spend: [], priciestTrip: null, convertedAtTodaysRate: [] }

  const tripsIn = (c) => trips.filter((t) => up(t.currency) === c).length
  const main = curs.slice().sort((a, b) => tripsIn(b) - tripsIn(a) || totals[b] - totals[a])[0]
  let mainTotal = 0
  const rest = []
  for (const cur of curs) {
    const v = live(totals[cur], cur, main)
    if (v == null) rest.push({ currency: cur, total: round2(totals[cur]) })
    else { mainTotal += v; if (cur !== main) todaysRate.add(cur) }
  }
  rest.sort((a, b) => b.total - a.total)

  let priciestTrip = null
  for (const [id, parts] of Object.entries(perTrip)) {
    let total = 0
    for (const [cur, v] of Object.entries(parts)) total += live(v, cur, main) ?? 0
    if (total > 0 && (!priciestTrip || total > priciestTrip.total)) priciestTrip = { title: byId.get(id).title, currency: main, total: round2(total) }
  }
  return {
    spend: [{ currency: main, total: round2(mainTotal) }].concat(rest),
    priciestTrip,
    convertedAtTodaysRate: [...todaysRate].filter((c) => c !== main).sort(),
  }
}

module.exports = { sumSpend }
