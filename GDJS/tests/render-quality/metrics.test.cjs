const { test } = require('node:test');
const assert = require('node:assert/strict');
const { summary, measure, compare, requireContent } = require('./metrics.js');

test('median, nearest-rank p95 and p99, original order and invalid data', () => {
  const raw = [3, 1, 4, 2];
  assert.deepEqual(summary(raw), { samples: 4, median: 2.5, p95: 4, p99: 4 });
  assert.deepEqual(raw, [3, 1, 4, 2]);
  assert.equal(summary([3, 2, 1]).median, 2);
  assert.equal(summary(Array.from({ length: 20 }, (_, i) => i)).p95, 18);
  assert.equal(summary(Array.from({ length: 100 }, (_, i) => i)).p99, 98);
  assert.equal(summary([]), null);
  for (const value of [NaN, Infinity, -1])
    assert.throws(() => summary([value]));
});

test('detect a tiny RGB defect, alpha-only error and correct top-left tile from GL rows', () => {
  const base = new Uint8Array(64 * 64 * 4),
    frame = base.slice();
  frame[4 * (63 * 64 + 47) + 2] = 255;
  frame[3] = 9;
  const result = compare(base, frame, 64, 64);
  assert.ok(result.mean < 0.1);
  assert.equal(result.changed, 1);
  assert.equal(result.max, 255);
  assert.equal(result.alphaMax, 9);
  assert.deepEqual([result.worst.x, result.worst.y], [32, 0]);
  assert.equal(compare(base, base, 64, 64).max, 0);
  assert.throws(() => compare(base, frame, 64, 63));
});

test('a stable spatial error has zero temporal residual even when both images change', () => {
  const a = Uint8Array.of(8, 0, 0, 255),
    b = Uint8Array.of(10, 0, 0, 255);
  const c = Uint8Array.of(12, 0, 0, 255),
    d = Uint8Array.of(14, 0, 0, 255);
  assert.equal(compare(c, d, 1, 1, { a, b }).temporalMax, 0);
  assert.equal(compare(d, c, 1, 1, { a, b }).temporalMax, 4);
});

test('reject two identical empty framebuffers even with an unexpected clear color', () => {
  for (const code of [0, 25, 255])
    assert.throws(() => requireContent(new Uint8Array(4096).fill(code)));
  const visible = new Uint8Array(4096);
  visible.fill(224, 0, 2048);
  requireContent(visible);
});

function harness(options = {}) {
  let tick = 0,
    active = null,
    created = 0,
    ended = 0;
  const deleted = new Set();
  const gl = {
    isContextLost: () => !!options.lost,
    getParameter: () => options.disjointAt === tick,
    createQuery: () => ++created,
    beginQuery: (_, q) => {
      assert.equal(active, null);
      active = q;
    },
    endQuery: () => {
      ended++;
      active = null;
    },
    getQueryParameter: (q, k) => (k === 'ready' ? !options.late : q * 1e6),
    deleteQuery: (q) => {
      assert.ok(!deleted.has(q));
      deleted.add(q);
    },
    QUERY_RESULT_AVAILABLE: 'ready',
    QUERY_RESULT: 'result',
  };
  return {
    run: () =>
      measure({
        gl,
        ext: options.noTimer ? null : {},
        warm: options.warm || 0,
        frames: 4,
        wait: async () => ++tick * 10,
        render: (i) => {
          options.observe?.(i, tick);
          if (i === options.failAt) throw Error('render failed');
        },
      }),
    check: () => {
      assert.equal(created, ended);
      assert.equal(deleted.size, created);
      assert.equal(active, null);
    },
  };
}

test('paces every warm-up frame and excludes it from query totals', async () => {
  const calls = [];
  const h = harness({ warm: 3, observe: (i, tick) => calls.push([i, tick]) });
  const result = await h.run();
  assert.deepEqual(calls, [
    [-3, 1],
    [-2, 2],
    [-1, 3],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ]);
  assert.equal(result.timer.valid, 4);
  h.check();
});
test('valid timers preserve raw series and convert ns to ms', async () => {
  const h = harness();
  const r = await h.run();
  assert.deepEqual(r.raw.gpuMs, [1, 2, 3, 4]);
  assert.deepEqual(r.raw.frameIntervalMs, [10, 10, 10, 10]);
  assert.equal(r.gpuMs.median, 2.5);
  assert.equal(r.timer.status, 'complete');
  h.check();
});
test('disjoint samples and timeouts are never counted as zero', async () => {
  for (const opts of [{ disjointAt: 2 }, { late: true }, { noTimer: true }]) {
    const h = harness(opts);
    const r = await h.run();
    h.check();
    assert.equal(r.gpuMs, null);
    assert.equal(r.timer.status, opts.noTimer ? 'unavailable' : 'incomplete');
    assert.equal(r.cpuMs.samples, 4);
  }
});
test('an exception closes and releases every GPU query', async () => {
  const h = harness({ failAt: 1, late: true });
  await assert.rejects(h.run(), /render failed/);
  h.check();
});
test('a lost context fails the trial', async () => {
  const h = harness({ lost: true });
  await assert.rejects(h.run(), /context lost/i);
  h.check();
});
