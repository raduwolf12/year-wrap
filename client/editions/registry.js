// Year Wrap edition registry. Loaded first; each editions/<year>.js then pushes one edition.
// Also loaded by test/editions.test.js under Node, so keep it free of DOM calls.
;(function (root) {
  root.TrekWrapEditions = root.TrekWrapEditions || []

  // A year after the newest released edition: its wrap is still being built, so the page shows
  // a "come back in December" placeholder instead of borrowing an old edition.
  root.TrekWrapIsUpcoming = function (editions, year) {
    var newest = -Infinity
    for (var i = 0; i < editions.length; i++) newest = Math.max(newest, editions[i].year)
    return editions.length > 0 && year > newest
  }

  // The edition for `year`: its own if released, else the newest one before it (a gap year between
  // editions), else null (the page then uses its built-in Classic). Past years keep their look forever.
  root.TrekWrapPick = function (editions, year) {
    var best = null
    for (var i = 0; i < editions.length; i++) {
      var e = editions[i]
      if (e.year <= year && (!best || e.year > best.year)) best = e
    }
    return best
  }
})(typeof window !== 'undefined' ? window : globalThis)
