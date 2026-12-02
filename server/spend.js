// Spending for the wrap. Each budget item is counted in its trip's currency the way TREK does it
// (client/src/hooks/useExchangeRates.ts bookedInTrip): amount / exchange_rate, where the rate is
// item-currency units per trip-currency unit. A foreign item whose rate is 1 was never frozen (TREK
// converts those at today's rate, which a plugin can't see), so it stays in its own currency. Nothing is converted between trips'
// currencies: a DKK trip and a JPY trip stay separate totals.
function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}
const round2 = (n) => Math.round(n * 100) / 100

// items: rows from ctx.costs.listMine(); trips: [{ id, title, currency }] for the year.
function sumSpend(items, trips) {
  const byId = new Map(trips.map((t) => [String(t.id), t]))
  const totals = {} // currency -> amount
  const perTrip = {} // "id|currency" -> amount
  for (const item of items || []) {
    const trip = byId.get(String(item.trip_id ?? item.tripId))
    if (!trip) continue
    const amount = num(item.total_price)
    if (amount == null) continue
    const tripCur = String(trip.currency || 'EUR').toUpperCase()
    const itemCur = String(item.currency || tripCur).toUpperCase()
    const rate = num(item.exchange_rate)
    let value = amount, cur = itemCur
    if (itemCur !== tripCur && rate != null && rate > 0 && rate !== 1) { value = amount / rate; cur = tripCur }
    totals[cur] = (totals[cur] || 0) + value
    const key = `${trip.id}|${cur}`
    perTrip[key] = (perTrip[key] || 0) + value
  }
  // Main currency: the one most of the year's trips are set to (raw amounts can't be compared across
  // currencies: 100,000 KRW is less than 1,000 DKK). Ties go to the larger total.
  const spend = Object.keys(totals)
    .map((currency) => ({ currency, total: round2(totals[currency]), trips: trips.filter((t) => String(t.currency || 'EUR').toUpperCase() === currency).length }))
    .sort((a, b) => b.trips - a.trips || b.total - a.total)
    .map(({ currency, total }) => ({ currency, total }))
  let priciestTrip = null
  if (spend.length) {
    const main = spend[0].currency
    for (const [key, total] of Object.entries(perTrip)) {
      const [id, cur] = key.split('|')
      if (cur === main && (!priciestTrip || total > priciestTrip.total)) priciestTrip = { title: byId.get(id).title, currency: cur, total: round2(total) }
    }
  }
  return { spend, priciestTrip }
}

module.exports = { sumSpend }
