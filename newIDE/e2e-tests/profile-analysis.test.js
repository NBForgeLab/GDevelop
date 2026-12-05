const assert = require('node:assert/strict');
const { test } = require('node:test');
const { analyzeProfile, formatReport } = require('./profile-analysis');

const node = (id, functionName, url = '', children = []) => ({
  id,
  callFrame: { functionName, url, lineNumber: 0 },
  children,
});

const profile = {
  startTime: 0,
  endTime: 10_000,
  nodes: [
    node(10, '(root)', '', [20, 30, 40, 80]),
    node(20, '(idle)'),
    node(30, '(program)'),
    node(40, 'step', 'http://test/Runtime/runtimescene.js', [50]),
    node(50, 'step', 'http://test/Runtime/runtimescene.js', [60]),
    node(60, 'draw', 'http://test/Runtime/pixi-renderers/pixi.js', [70]),
    node(70, 'flush'),
    node(80, 'events', 'http://test/code0.js'),
  ],
  samples: [20, 20, 20, 30, 40, 50, 70, 70, 80, 80],
};

test('separates idle and renderer work and counts recursive calls once', () => {
  const result = analyzeProfile(profile);
  assert.equal(result.samples, 10);
  assert.deepEqual(result.categories, {
    Idle: 3,
    'Browser / native (unattributed)': 1,
    'GDevelop engine': 2,
    Rendering: 2,
    'Game events': 2,
  });
  assert.deepEqual(
    result.functions.map(({ name, self, inclusive }) => [
      name,
      self,
      inclusive,
    ]),
    [
      ['step', 2, 4],
      ['flush', 2, 2],
      ['events', 2, 2],
      ['draw', 0, 2],
    ]
  );
  assert.ok(
    result.stacks.some(
      ({ path, count }) => path === 'step → step → draw → flush' && count === 2
    )
  );
});

test('reports a category increase against a separate reference capture', () => {
  const baseline = analyzeProfile({ ...profile, samples: [20, 20, 20, 80] });
  assert.match(
    formatReport(analyzeProfile(profile), baseline),
    /Idle \| 30\.0% \| 75\.0% \| -45\.0 pp/
  );
});

test('rejects captures without sampled stacks', () => {
  assert.throws(
    () => analyzeProfile({ ...profile, samples: [] }),
    /no CPU samples/i
  );
});
