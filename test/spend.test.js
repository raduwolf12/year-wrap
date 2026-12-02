// node test/spend.test.js — the "You invested in memories" totals, checked against TREK's own rule:
// trip amount = amount / exchange_rate, and a foreign row with rate 1 was never frozen (today's rate).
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
  { trip_id: 5, total_price: 9000, currency: 'KRW', exchange_rate: 1 }, // never frozen
  { trip_id: 77, total_price: 999, currency: 'DKK' }, // a trip outside the year
  { trip_id: 4, total_price: 'n/a', currency: 'DKK' }, // junk amount
]
const dkk = 4042 + 3958.68 + 50 + 900

// Rates down (ctx.rates.get returned null): frozen rates still apply, the rest stays separate.
{
  const { spend, priciestTrip, convertedAtTodaysRate } = sumSpend(items, trips, {})
  assert.deepStrictEqual(spend.map((s) => s.currency), ['DKK', 'KRW', 'EUR'], 'DKK (2 trips) leads; leftovers by size')
  near(spend[0].total, dkk, 'DKK total converts the yuan the way TREK does')
  near(spend.find((s) => s.currency === 'EUR').total, 247.82, 'DKK spent on a EUR trip divides by the rate')
  near(spend.find((s) => s.currency === 'KRW').total, 9000, 'unfrozen KRW is kept apart, never counted 1:1')
  assert.strictEqual(priciestTrip.title, 'Beijing')
  assert.deepStrictEqual(convertedAtTodaysRate, [])
}

// Rates available: unfrozen KRW joins its trip at today's rate, the EUR trip folds into DKK, one total.
{
  const fx = { DKK: { EUR: 0.134, KRW: 200 }, EUR: { DKK: 7.46 } }
  const { spend, priciestTrip, convertedAtTodaysRate } = sumSpend(items, trips, fx)
  assert.strictEqual(spend.length, 1, 'one number on the slide')
  near(spend[0].total, dkk + 9000 / 200 + 247.82 / 0.134, 'everything in DKK')
  assert.deepStrictEqual(convertedAtTodaysRate, ['EUR', 'KRW'], 'the slide notes what used today\'s rate')
  assert.strictEqual(priciestTrip.currency, 'DKK')
}

// Only the reverse map available (EUR base): still converts.
{
  const { spend } = sumSpend([{ trip_id: 13, total_price: 10, currency: 'EUR' }, { trip_id: 4, total_price: 100, currency: 'DKK' }],
    trips, { EUR: { DKK: 7.5 } })
  near(spend[0].total, 175, 'EUR 10 at 7.5 plus DKK 100')
}

assert.deepStrictEqual(sumSpend([], trips, {}), { spend: [], priciestTrip: null, convertedAtTodaysRate: [] })
console.log('ok: spend totals follow TREK\'s conversion, fold into one currency at today\'s rates, fall back without them')
