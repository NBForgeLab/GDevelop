const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { verify, verifyTiming } = require('./check-courtyard.cjs');
const { summary } = require('./metrics.js');

function trial() {
  const ms = Array.from({ length: 48 }, (_, i) => i + 1);
  return {
    frames: 48,
    warm: 12,
    raw: { cpuMs: ms, frameIntervalMs: ms, gpuMs: ms },
    timer: { valid: 48, discarded: 0, unresolved: 0, status: 'complete' },
    cpuMs: summary(ms),
    gpuMs: summary(ms),
    frameIntervalMs: summary(ms),
  };
}
test('rejects a biased median, a stale p95 and partial query coverage', () => {
  const t = trial();
  verifyTiming(t, true);
  for (const key of ['median', 'p95']) {
    const altered = structuredClone(t);
    altered.gpuMs[key]++;
    assert.throws(() => verifyTiming(altered, true), /GPU summary/);
  }
  t.raw.gpuMs = t.raw.gpuMs.slice(0, 47);
  t.gpuMs = null;
  t.timer = { valid: 47, discarded: 0, unresolved: 1, status: 'incomplete' };
  verifyTiming(t, false);
  assert.throws(() => verifyTiming(t, true), /Incomplete GPU/);
});
test('rejects missing trials, duplicate rounds and a software device in a hardware run', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gdjs-check-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(
    path.join(dir, 'run.json'),
    JSON.stringify({
      version: 2,
      mode: 'courtyard',
      profile: 'quick',
      hardware: 'AMD',
      success: 1,
      failed: 0,
      trials: 24,
      captures: 0,
      comparisons: 0,
    })
  );
  const variants = [
    'direct',
    'bloom',
    'ao',
    'reference',
    'scale75',
    'scale50',
    'samples8',
    'normals',
  ];
  const rows = [0, 1, 2].flatMap((round) =>
    (round === 1 ? variants.slice().reverse() : variants).map(
      (variant, position) => ({
        scenario: 'courtyard-v1',
        device: 'AMD',
        browser: 'Chrome',
        width: 1280,
        height: 720,
        variant,
        round,
        position,
        cascades: 3,
        shadowQuality: 'high',
        shadowFilter: 'pcf-high',
        curve: 'aces',
        ao: ['direct', 'bloom'].includes(variant)
          ? null
          : {
              samples: variant === 'samples8' ? 8 : 12,
              resolution:
                variant === 'scale75' ? 0.75 : variant === 'scale50' ? 0.5 : 1,
              sceneNormals: variant === 'normals',
            },
        bloom: ['direct', 'ao'].includes(variant) ? null : {},
        ...trial(),
      })
    )
  );
  function check(list) {
    fs.writeFileSync(
      path.join(dir, 'timings.jsonl'),
      list.map((row) => JSON.stringify(row)).join('\n')
    );
    return verify(dir, true);
  }
  assert.equal(check(rows).validQueries, 1152);
  assert.equal(verify(dir, true, 48).gaps.length, 0);
  assert.equal(verify(dir, true, 47).gaps.length, 24);
  assert.throws(
    () =>
      check([
        ...rows.slice(0, -1),
        { ...rows.at(-1), warmupMode: 'animation-frame' },
      ]),
    /Mixed warm-up/
  );
  assert.throws(() => check(rows.slice(1)));
  assert.throws(() => check([...rows.slice(0, -1), rows[0]]), /Duplicate/);
  assert.throws(
    () => check(rows.map((row) => ({ ...row, device: 'SwiftShader' }))),
    /Wrong GPU/
  );
});
