// Spending for the wrap. Each budget item is counted in its trip's currency, using the exchange rate
// TREK froze on the item (the same conversion TREK's own budget total uses). An item with no usable
// rate stays in its own currency rather than being guessed. Nothing is converted between trips'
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
    const tripCur = trip.currency || item.currency || 'EUR'
    const itemCur = item.currency || tripCur
    let value = amount, cur = itemCur
    if (itemCur !== tripCur) {
      const converted = num(item.trip_amount) ?? (num(item.exchange_rate) > 0 ? amount * num(item.exchange_rate) : null)
      if (converted != null) { value = converted; cur = tripCur }
    }
    totals[cur] = (totals[cur] || 0) + value
    const key = `${trip.id}|${cur}`
    perTrip[key] = (perTrip[key] || 0) + value
  }
  // Main currency: the one most of the year's trips are set to (raw amounts can't be compared across
  // currencies: 100,000 KRW is less than 1,000 DKK). Ties go to the larger total.
  const spend = Object.keys(totals)
    .map((currency) => ({ currency, total: round2(totals[currency]), trips: trips.filter((t) => t.currency === currency).length }))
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
