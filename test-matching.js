// Run with: node test-matching.js
const assert = require('node:assert');
const { meaningfulUrls, jaccard, matchWindowsToOrphans } = require('./matching.js');

assert.deepStrictEqual(
  meaningfulUrls([{ url: 'https://a.com' }, { url: 'chrome://newtab/' }, { url: 'about:blank' }, { pendingUrl: 'https://b.com' }, { url: 'https://a.com' }]),
  ['https://a.com', 'https://b.com']
);

assert.strictEqual(jaccard([], ['x']), 0);
assert.strictEqual(jaccard(['a', 'b'], ['a', 'b']), 1);
assert.strictEqual(jaccard(['a', 'b'], ['b', 'c']), 1 / 3);

const orphans = [
  { urls: ['a', 'b', 'c'], pos: 2 },
  { urls: ['x', 'y'], pos: 0 },
];

// Both windows match; results come back in saved-position order (pos 0 first).
assert.deepStrictEqual(
  matchWindowsToOrphans([{ id: 10, urls: ['a', 'b', 'c'] }, { id: 11, urls: ['x', 'y', 'z'] }], orphans),
  [{ id: 11, index: 1 }, { id: 10, index: 0 }]
);

// Below the 0.5 threshold: no match.
assert.deepStrictEqual(matchWindowsToOrphans([{ id: 10, urls: ['a', 'q', 'r', 's'] }], orphans), []);

// Two windows compete for one orphan: the better overlap wins, the other gets nothing.
assert.deepStrictEqual(
  matchWindowsToOrphans([{ id: 1, urls: ['a', 'b'] }, { id: 2, urls: ['a', 'b', 'c'] }], [orphans[0]]),
  [{ id: 2, index: 0 }]
);

// Threshold is 65%: 2 of 3 shared (66.7%) matches, 3 of 5 (60%) doesn't.
assert.strictEqual(matchWindowsToOrphans([{ id: 1, urls: ['a', 'b'] }], [{ urls: ['a', 'b', 'c'], pos: 0 }]).length, 1);
assert.strictEqual(matchWindowsToOrphans([{ id: 1, urls: ['a', 'b', 'c'] }], [{ urls: ['a', 'b', 'c', 'd', 'e'], pos: 0 }]).length, 0);

// Windows with no meaningful URLs never match.
assert.deepStrictEqual(matchWindowsToOrphans([{ id: 1, urls: [] }], orphans), []);

console.log('matching tests passed');
