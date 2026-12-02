// Year Wrap edition registry. Loaded first; each editions/<year>.js then pushes one edition.
// Also loaded by test/editions.test.js under Node, so keep it free of DOM calls.
;(function (root) {
  root.TrekWrapEditions = root.TrekWrapEditions || []

  // The edition for `year`: its own if released, else the newest one before it, else null
  // (the page then uses its built-in Classic). Past years keep their look forever, and a year
  // whose December edition hasn't shipped yet borrows last year's until it does.
  root.TrekWrapPick = function (editions, year) {
    var best = null
    for (var i = 0; i < editions.length; i++) {
      var e = editions[i]
      if (e.year <= year && (!best || e.year > best.year)) best = e
    }
    return best
  }
})(typeof window !== 'undefined' ? window : globalThis)
