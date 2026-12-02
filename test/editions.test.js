// node test/editions.test.js — checks every edition file and the year → edition resolver.
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const dir = path.join(__dirname, '..', 'client', 'editions')
const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8')
// The page's own inline script must parse, or the whole wrap is blank.
for (const [, src] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(src, { filename: 'client/index.html' })
const files = fs.readdirSync(dir).filter((f) => /^\d{4}\.js$/.test(f)).sort()
const ctx = { window: {} }
vm.createContext(ctx)
vm.runInContext(fs.readFileSync(path.join(dir, 'registry.js'), 'utf8'), ctx)
for (const f of files) {
  assert.ok(html.includes(`./editions/${f}`), `${f} is not loaded by a <script> tag in client/index.html`)
  vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f })
}
const editions = ctx.window.TrekWrapEditions
const pick = ctx.window.TrekWrapPick
const CORE = ['intro', 'trips', 'days', 'first', 'top', 'month', 'places', 'distance', 'spend', 'personality', 'story', 'summary']

assert.strictEqual(editions.length, files.length, 'each editions/<year>.js must push exactly one edition')
const seenYears = new Set(), seenIds = new Set()
for (const e of editions) {
  const where = `edition ${e.year} (${e.name})`
  assert.ok(files.includes(`${e.year}.js`), `${where} lives in a file not named ${e.year}.js`)
  assert.ok(!seenYears.has(e.year), `${where}: two editions for one year`)
  assert.ok(!seenIds.has(e.id) && /^[a-z][a-z0-9-]*$/.test(e.id) && e.id !== 'pop', `${where}: id must be unique, lowercase, not "pop"`)
  seenYears.add(e.year); seenIds.add(e.id)
  assert.ok(e.name && typeof e.decor === 'function', `${where}: needs name and decor()`)
  assert.ok(Array.isArray(e.palettes) && e.palettes.length, `${where}: needs palettes`)
  for (const p of e.palettes) assert.ok(p.length === 4 && p.every((c) => /^#[0-9a-f]{3,8}$/i.test(c)), `${where}: palette ${p} must be 4 hex colours [bg, a, b, text]`)
  for (const id of e.order || []) assert.ok(CORE.includes(id) || (e.slides && e.slides[id]), `${where}: order names unknown slide "${id}"`)
  if (e.order) assert.ok(e.order[0] === 'intro' && e.order.includes('summary'), `${where}: order must start with intro and include summary`)
  if (e.css) for (const rule of e.css.split('\n').filter((l) => l.includes('{') && !l.startsWith('@') && !l.startsWith(' ')))
    assert.ok(rule.startsWith(`.t-${e.id}`), `${where}: CSS must be scoped under .t-${e.id}: ${rule.slice(0, 60)}`)
}

// Resolver: own edition, else newest earlier one, else null (page falls back to Classic).
const years = editions.map((e) => e.year).sort((a, b) => a - b)
assert.strictEqual(pick(editions, years[0] - 1), null, 'years before the first edition fall back to Classic')
for (const y of years) assert.strictEqual(pick(editions, y).year, y, `${y} uses its own edition`)
assert.strictEqual(pick([{ year: 2023 }, { year: 2026 }], 2025).year, 2023, 'a gap year uses the newest earlier edition')

// Years after the newest edition get the "being built" placeholder; released and past years never do.
const upcoming = ctx.window.TrekWrapIsUpcoming
const newest = years[years.length - 1]
assert.strictEqual(upcoming(editions, newest + 1), true, 'the year after the newest edition is upcoming')
assert.strictEqual(upcoming(editions, newest + 5), true, 'later years are upcoming too')
for (const y of [...years, years[0] - 3]) assert.strictEqual(upcoming(editions, y), false, `${y} is not upcoming`)
assert.strictEqual(upcoming([], 2030), false, 'no editions loaded: no placeholder (Classic instead)')

console.log(`ok: ${editions.length} editions (${years.join(', ')}), resolver checks pass`)
