// node test/spend.test.js — the "You invested in memories" totals.
const assert = require('node:assert')
const { sumSpend } = require('../server/spend')

const trips = [
  { id: 4, title: 'Beijing', currency: 'DKK' },
  { id: 5, title: 'Seoul', currency: 'DKK' },
  { id: 9, title: 'Busan solo', currency: 'KRW' },
]
const items = [
  // A DKK trip with expenses entered in yuan: counted in DKK at TREK's frozen rate, not split off.
  { trip_id: 4, total_price: 4042, currency: 'DKK' },
  { trip_id: 4, total_price: 3837.78, currency: 'CNY', exchange_rate: 1.0315 },
  { trip_id: 4, total_price: 100, currency: 'CNY', trip_amount: 103.15 },
  { trip_id: 4, total_price: 50, currency: null }, // no currency: the trip's
  { trip_id: 5, total_price: 900, currency: 'DKK' },
  // A foreign item with no rate stays in its own currency instead of being guessed.
  { trip_id: 5, total_price: 20000, currency: 'KRW' },
  // A KRW trip: a huge raw number, but only one trip, so DKK stays the headline currency.
  { trip_id: 9, total_price: 1500000, currency: 'KRW' },
  { trip_id: 77, total_price: 999, currency: 'DKK' }, // a trip outside the year
  { trip_id: 4, total_price: 'n/a', currency: 'DKK' }, // junk amount
]
const { spend, priciestTrip } = sumSpend(items, trips)
const dkk = 4042 + 3837.78 * 1.0315 + 103.15 + 50 + 900
assert.deepStrictEqual(spend[0], { currency: 'DKK', total: Math.round(dkk * 100) / 100 }, 'DKK is the main total, with the yuan converted in')
assert.deepStrictEqual(spend[1], { currency: 'KRW', total: 1520000 }, 'unconvertible and other-trip-currency items are listed separately')
assert.strictEqual(spend.length, 2)
assert.strictEqual(priciestTrip.title, 'Beijing', 'priciest trip is compared in the main currency only')
assert.deepStrictEqual(sumSpend([], trips), { spend: [], priciestTrip: null })

console.log('ok: spend totals convert per trip and pick the main currency by trips')
