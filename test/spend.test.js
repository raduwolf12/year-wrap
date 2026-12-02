// node test/spend.test.js — the "You invested in memories" totals, checked against TREK's own rule:
// trip amount = amount / exchange_rate, and a foreign row with rate 1 was never frozen.
const assert = require('node:assert')
const { sumSpend } = require('../server/spend')
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 0.02, `${msg}: got ${a}, want ${b}`)

const trips = [
  { id: 4, title: 'Beijing', currency: 'DKK' },
  { id: 5, title: 'Seoul', currency: 'DKK' },
  { id: 13, title: 'Göteborg', currency: 'EUR' },
]
const items = [
  // Real shapes: TREK shows 3837.78 CNY as 3958.68 DKK, and 1854 DKK on a EUR trip as 247.82 EUR.
  { trip_id: 4, total_price: 4042, currency: 'DKK', exchange_rate: 1 },
  { trip_id: 4, total_price: 3837.78, currency: 'CNY', exchange_rate: 3837.78 / 3958.68 },
  { trip_id: 4, total_price: 50, currency: null, exchange_rate: 1 }, // no currency: the trip's
  { trip_id: 13, total_price: 1854, currency: 'DKK', exchange_rate: 1854 / 247.82 },
  { trip_id: 5, total_price: 900, currency: 'dkk', exchange_rate: 1 }, // case doesn't matter
  // Never frozen (rate 1, foreign): must not count as 9000 DKK; it stays in KRW.
  { trip_id: 5, total_price: 9000, currency: 'KRW', exchange_rate: 1 },
  { trip_id: 77, total_price: 999, currency: 'DKK' }, // a trip outside the year
  { trip_id: 4, total_price: 'n/a', currency: 'DKK' }, // junk amount
]
const { spend, priciestTrip } = sumSpend(items, trips)
assert.deepStrictEqual(spend.map((s) => s.currency), ['DKK', 'EUR', 'KRW'], 'DKK (2 trips) leads, then EUR, then the unfrozen KRW')
near(spend[0].total, 4042 + 3958.68 + 50 + 900, 'DKK total converts the yuan the way TREK does')
near(spend[1].total, 247.82, 'DKK spent on a EUR trip divides by the rate')
near(spend[2].total, 9000, 'unfrozen KRW is kept apart, not counted 1:1')
assert.strictEqual(priciestTrip.title, 'Beijing', 'priciest trip is compared in the main currency only')
assert.deepStrictEqual(sumSpend([], trips), { spend: [], priciestTrip: null })

console.log('ok: spend totals follow TREK\'s conversion and pick the main currency by trips')
