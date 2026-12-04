// ── Live waitlist counts ──────────────────────────────────────────
// Replaces the old hardcoded scarcity numbers ("53 spots left",
// "47 / 100 claimed") with live values from the API so the site can
// never contradict itself again.
//
// Usage in markup:
//   <span data-count-template="{left} spots left">limited spots</span>
//   <span data-count-template="{claimed} / 100 claimed">filling up</span>
//   <div data-claimed-bar></div>          ← width set to {claimed}%
//
// The default text inside the element is the graceful fallback, it
// stays untouched if the API is unreachable or returns nonsense, so
// the page never shows "NaN spots left".
//
// Backend contract (same API base as the waitlist form):
//   GET  ${AMPLIFLOW_API_BASE}/api/waitlist/count
//   200  { "data": { "count": <number of signups> } }
//        (also accepted: { "count": N } or { "data": { "total": N } })
// Spots math: FOUNDING_CAP fixed at 100 founding seats.

(function liveWaitlistCounts() {
  var FOUNDING_CAP = 100;

  var apiBase =
    (typeof window !== 'undefined' && window.AMPLIFLOW_API_BASE) ||
    new URLSearchParams(location.search).get('api') ||
    'https://app.ampliflow.in';

  var nodes = document.querySelectorAll('[data-count-template]');
  var bars = document.querySelectorAll('[data-claimed-bar]');
  if (!nodes.length && !bars.length) return;

  fetch(apiBase + '/api/waitlist/count', { headers: { Accept: 'application/json' } })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (payload) {
      if (!payload) return;
      var count =
        (payload.data && (payload.data.count != null ? payload.data.count : payload.data.total)) != null
          ? (payload.data.count != null ? payload.data.count : payload.data.total)
          : payload.count;
      count = Number(count);
      if (!isFinite(count) || count < 0) return;

      var claimed = Math.min(count, FOUNDING_CAP);
      var left = Math.max(0, FOUNDING_CAP - count);

      nodes.forEach(function (el) {
        var tpl = el.getAttribute('data-count-template');
        el.textContent = tpl
          .replace('{claimed}', String(claimed))
          .replace('{left}', String(left))
          .replace('{count}', String(count));
      });
      bars.forEach(function (el) {
        el.style.width = Math.round((claimed / FOUNDING_CAP) * 100) + '%';
      });
    })
    .catch(function () { /* fallback text stays */ });
})();
