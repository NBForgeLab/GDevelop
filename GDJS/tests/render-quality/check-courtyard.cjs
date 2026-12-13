// Offline validation of one complete Karma run, independent of its console log.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { summary } = require('./metrics.js');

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
const depths = [15, 12.29, 12.26, 12.23, 9, 5.4, 5.37, 5.34, 4];
function verifyTiming(row, requireGpu) {
  const { timer, frames, raw } = row;
  for (const key of ['cpuMs', 'frameIntervalMs']) {
    assert.equal(raw[key].length, frames, key);
    assert.deepEqual(row[key], summary(raw[key]), key);
  }
  for (const n of [timer.discarded, timer.unresolved, timer.valid])
    assert(Number.isInteger(n) && n >= 0, 'Invalid query count');
  assert.equal(timer.valid, raw.gpuMs.length);
  const count = timer.valid + timer.unresolved + timer.discarded;
  assert(count === 0 || count === frames, 'Missing queries');
  const complete = timer.valid === frames;
  assert.equal(
    timer.status,
    complete ? 'complete' : count ? 'incomplete' : 'unavailable'
  );
  if (requireGpu) assert(complete, 'Incomplete GPU coverage');
  const gpu = summary(raw.gpuMs);
  assert.deepEqual(row.gpuMs, complete ? gpu : null, 'GPU summary');
}
function verify(dir, requireGpu = false, maxGapMs = Infinity) {
  const read = (name) => fs.readFileSync(path.join(dir, name));
  const run = JSON.parse(read('run.json'));
  assert.equal(run.version, 2);
  assert.equal(run.mode, 'courtyard');
  assert(['audit', 'quick', 'full'].includes(run.profile));
  const full = run.profile === 'full',
    audit = run.profile === 'audit';
  const sizes = run.bothSizes || full ? [720, 1080] : [720];
  assert.equal(run.success, sizes.length);
  assert.equal(run.failed, 0);
  if (requireGpu) assert(run.hardware?.trim(), 'Hardware selection missing');
  const names = audit ? [...variants, 'native'] : variants;
  const rounds = audit ? depths.length : full ? 5 : 3;
  const expected = sizes.length * names.length * rounds;
  assert.equal(run.trials, audit ? 0 : expected);
  assert.equal(run.comparisons, audit ? expected : 0);
  assert.equal(run.captures, audit ? sizes.length * names.length : 0);
  assert.equal(
    fs.readdirSync(dir).filter((f) => f.endsWith('.png')).length,
    run.captures
  );
  const rows = read(audit ? 'comparisons.jsonl' : 'timings.jsonl')
    .toString()
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
  assert.equal(rows.length, expected);
  const seen = new Set();
  const changes = new Map();
  const first = rows[0];
  const gaps = [];
  for (const row of rows) {
    const { height, width, variant, device } = row;
    assert.equal(row.scenario, 'courtyard-v1');
    assert(sizes.includes(height));
    assert.equal(width, (height * 16) / 9);
    assert.equal(device, first.device);
    assert.equal(row.browser, first.browser);
    if (run.hardware) {
      assert(
        device.toLowerCase().includes(run.hardware.trim().toLowerCase()),
        'Wrong GPU'
      );
      assert(
        !/swiftshader|basic render driver|llvmpipe|software rasterizer/i.test(
          device
        )
      );
    }
    assert.equal(row.cascades, 3);
    assert.equal(row.shadowFilter, 'pcf-high');
    assert.equal(row.shadowQuality, 'high');
    assert.equal(row.curve, 'aces');
    assert(names.includes(variant));
    assert.equal(!!row.bloom, !['direct', 'ao'].includes(variant));
    if (['direct', 'bloom'].includes(variant)) assert.equal(row.ao, null);
    else {
      assert.equal(row.ao.samples, variant === 'samples8' ? 8 : 12);
      assert.equal(
        row.ao.resolution,
        variant === 'scale50' ? 0.5 : variant === 'scale75' ? 0.75 : 1
      );
      assert.equal(row.ao.sceneNormals, variant === 'normals');
    }
    const index = audit ? row.pose : row.round;
    assert(Number.isInteger(index) && index >= 0 && index < rounds);
    const key = [height, variant, index].join('/');
    assert(!seen.has(key), 'Duplicate ' + key);
    seen.add(key);
    if (!audit) {
      assert.equal(row.frames, full ? 600 : 48);
      assert.equal(row.warm, full ? 120 : 12);
      assert.equal(
        row.position,
        (index % 2 ? names.slice().reverse() : names).indexOf(variant)
      );
      verifyTiming(row, requireGpu);
      assert.equal(row.warmupMode, first.warmupMode, 'Mixed warm-up modes');
      const peak = Math.max(...row.raw.gpuMs, ...row.raw.frameIntervalMs);
      if (peak > maxGapMs) gaps.push({ key, peakMs: peak });
      continue;
    }
    assert.equal(row.targetDepth, depths[index]);
    assert.equal(row.alphaMax, 0);
    for (const v of [row.mean, row.max, row.worst.mean])
      assert(Number.isFinite(v) && v >= 0 && v <= 255);
    assert(
      Number.isInteger(row.changed) &&
        row.changed >= 0 &&
        row.changed <= width * height
    );
    if (['native', 'reference'].includes(variant))
      assert(row.max <= 2 && row.changed === 0, 'Control mismatch');
    const id = [height, variant].join('/');
    changes.set(id, (changes.get(id) || 0) + row.changed);
    if (index === 4) {
      const png = read(
        'courtyard-' +
          height +
          '-' +
          variant +
          (variant === 'reference' ? '' : '-paired') +
          '.png'
      );
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
      assert.equal(png.readUInt32BE(16), width);
      assert.equal(png.readUInt32BE(20), height);
      assert.equal(
        png.subarray(-12).toString('hex'),
        '0000000049454e44ae426082'
      );
    }
  }
  if (audit)
    for (const h of sizes)
      for (const v of ['direct', 'ao', 'bloom'])
        assert(changes.get(h + '/' + v) > 100, 'Missing visible effect');
  return {
    device: first.device,
    profile: run.profile,
    rows: rows.length,
    ...(!audit && { warmup: first.warmupMode || 'burst', gaps }),
    validQueries: rows.reduce((n, r) => n + (r.timer?.valid || 0), 0),
  };
}
if (require.main === module) {
  const args = process.argv.slice(2);
  const limit = args.find((a) => a.startsWith('--max-gap-ms='));
  const maxGapMs = limit ? Number(limit.split('=')[1]) : Infinity;
  assert(
    maxGapMs > 0 && (!limit || Number.isFinite(maxGapMs)),
    'Invalid gap limit'
  );
  const dirs = args.filter((a) => a !== '--require-gpu' && a !== limit);
  assert(dirs.length, 'Pass at least one courtyard result directory');
  for (const dir of dirs) {
    const result = verify(dir, args.includes('--require-gpu'), maxGapMs);
    console.log(dir, result);
    if (result.gaps?.length) process.exitCode = 1;
  }
}
module.exports = { verify, verifyTiming };
