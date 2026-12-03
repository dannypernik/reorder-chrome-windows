// Pure helpers for re-identifying a window by its tab URLs. Loaded by background.js via importScripts.

const BLANK_URL = /^(about:blank|chrome:\/\/newtab|chrome-untrusted:\/\/new-tab-page)/;
const MATCH_THRESHOLD = 0.65;

function meaningfulUrls(tabs) {
  const urls = (tabs || []).map((t) => t.url || t.pendingUrl).filter((u) => u && !BLANK_URL.test(u));
  return [...new Set(urls)];
}

function jaccard(a, b) {
  if (!a.length || !b.length) return 0;
  const inB = new Set(b);
  const shared = a.filter((u) => inB.has(u)).length;
  return shared / (a.length + b.length - shared);
}

// windows: [{id, urls}], orphans: [{urls, pos}]. Greedy one-to-one, best score first.
// Returns [{id, index}] (index into orphans) sorted by saved position, so callers can
// re-insert each window at its old slot in ascending order.
function matchWindowsToOrphans(windows, orphans) {
  const pairs = [];
  for (const w of windows) {
    orphans.forEach((o, index) => {
      const score = jaccard(w.urls, o.urls);
      if (score >= MATCH_THRESHOLD) pairs.push({ id: w.id, index, score });
    });
  }
  pairs.sort((a, b) => b.score - a.score);

  const usedWindows = new Set();
  const usedOrphans = new Set();
  const matches = [];
  for (const p of pairs) {
    if (usedWindows.has(p.id) || usedOrphans.has(p.index)) continue;
    usedWindows.add(p.id);
    usedOrphans.add(p.index);
    matches.push({ id: p.id, index: p.index });
  }
  return matches.sort((a, b) => orphans[a.index].pos - orphans[b.index].pos);
}

if (typeof module !== 'undefined') module.exports = { meaningfulUrls, jaccard, matchWindowsToOrphans };
