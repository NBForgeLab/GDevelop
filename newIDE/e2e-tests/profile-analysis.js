const { readFile } = require('node:fs/promises');

const idle = 'Idle';
const native = 'Browser / native (unattributed)';
const gc = 'Garbage collection';
const editor = 'Editor / Vite dependencies';
const metaFrames = new Map([
  ['(idle)', idle],
  ['(program)', native],
  ['(root)', native],
  ['(garbage collector)', gc],
]);

const sourceCategory = (url) => {
  const source = url.split(/[?#]/, 1)[0];
  if (/\/code\d+\.js$/i.test(source)) return 'Game events';
  if (
    /pixi-renderers|three-renderers|\/(?:pixi|three)(?:\.min)?\.js$/i.test(
      source
    )
  ) {
    return 'Rendering';
  }
  if (
    /\/Runtime\/|\/(?:runtimegame|runtimescene|scenestack)\.js$/i.test(source)
  ) {
    return 'GDevelop engine';
  }
  if (/\/src\/|\/\.cache\/vite\/|\/node_modules\/\.vite\//i.test(source)) {
    return editor;
  }
  return null;
};

const analyzeProfile = (profile) => {
  if (!Array.isArray(profile.samples) || !profile.samples.length) {
    throw new Error('The profile contains no CPU samples.');
  }
  const durationUs = profile.endTime - profile.startTime;
  if (!Number.isFinite(durationUs) || durationUs <= 0) {
    throw new Error('The profile duration must be positive.');
  }
  const nodes = new Map(profile.nodes.map((node) => [node.id, node]));
  const parents = new Map();
  for (const node of nodes.values()) {
    if (node.parent != null) parents.set(node.id, node.parent);
    for (const child of node.children || []) parents.set(child, node.id);
  }

  const hits = new Map();
  for (const id of profile.samples) hits.set(id, (hits.get(id) || 0) + 1);

  const categories = {};
  const functions = new Map();
  const stacks = [];
  for (const [id, count] of hits) {
    const leaf = nodes.get(id);
    if (!leaf) throw new Error(`CPU sample references missing node ${id}.`);
    let category = metaFrames.get(leaf.callFrame.functionName);
    if (!category) {
      const visited = new Set();
      const functionsInStack = new Set();
      const stack = [];
      for (let frame = leaf; frame; frame = nodes.get(parents.get(frame.id))) {
        if (visited.has(frame.id))
          throw new Error('The CPU profile has a cyclic stack.');
        visited.add(frame.id);
        const { functionName, url, lineNumber, columnNumber } = frame.callFrame;
        if (metaFrames.has(functionName)) continue;
        category ||= sourceCategory(url);
        const name = functionName || '(anonymous)';
        stack.push(name);
        const source = url.split(/[?#]/, 1)[0];
        const location =
          source && lineNumber >= 0 ? `${source}:${lineNumber + 1}` : source;
        const key = JSON.stringify([name, location, columnNumber]);
        if (!functions.has(key))
          functions.set(key, { name, location, self: 0, inclusive: 0 });
        const entry = functions.get(key);
        if (frame === leaf) entry.self += count;
        // Recursive invocations share a function identity within one sampled stack.
        if (!functionsInStack.has(key)) entry.inclusive += count;
        functionsInStack.add(key);
      }
      category ||= leaf.callFrame.url ? 'Other JavaScript' : native;
      if (category !== editor) {
        stacks.push({ count, path: stack.slice(0, 5).reverse().join(' → ') });
      }
    }
    categories[category] = (categories[category] || 0) + count;
  }
  return {
    durationMs: durationUs / 1000,
    samples: profile.samples.length,
    categories,
    stacks: stacks.sort((a, b) => b.count - a.count),
    functions: [...functions.values()].sort(
      (a, b) => b.self - a.self || b.inclusive - a.inclusive
    ),
  };
};

const percentage = (samples, total) => (100 * samples) / total;
const percent = (value) => `${value.toFixed(1)}%`;
const cell = (text) => text.replace(/[\r\n]/g, ' ').replace(/\|/g, '\\|');

const formatReport = (result, baseline) => {
  const categories = [
    ...new Set([
      ...Object.keys(result.categories),
      ...Object.keys(baseline?.categories || {}),
    ]),
  ].sort((a, b) => (result.categories[b] || 0) - (result.categories[a] || 0));
  const top = categories.find(
    (name) => ![idle, native, editor].includes(name) && result.categories[name]
  );
  const share = (count) => percent(percentage(count, result.samples));
  const lines = [
    '# Game preview CPU analysis',
    '',
    `Recording: ${result.durationMs.toFixed(0)} ms, ${result.samples} samples.`,
    '',
    top
      ? `Largest attributed category to inspect: **${top}** (${share(result.categories[top])}).`
      : 'No game-side hotspot could be attributed.',
    `Idle: ${share(result.categories[idle] || 0)}. Garbage collection: ${share(result.categories[gc] || 0)}.`,
    'These are shares of sampled stacks. Idle is not CPU work. Unattributed samples do not identify a cause. Garbage collection is measured only for this capture.',
    '',
    '## Sample breakdown',
    '',
    baseline
      ? '| Category | Current | Reference | Change |'
      : '| Category | Samples | Share |',
    baseline ? '| --- | ---: | ---: | ---: |' : '| --- | ---: | ---: |',
  ];
  if (baseline) {
    lines.splice(
      3,
      0,
      `Reference recording: ${baseline.durationMs.toFixed(0)} ms, ${baseline.samples} samples.`
    );
  }
  for (const name of categories) {
    const count = result.categories[name] || 0;
    if (baseline) {
      const reference = percentage(
        baseline.categories[name] || 0,
        baseline.samples
      );
      const change = percentage(count, result.samples) - reference;
      lines.push(
        `| ${name} | ${share(count)} | ${percent(reference)} | ${change > 0 ? '+' : ''}${change.toFixed(1)} pp |`
      );
    } else {
      lines.push(`| ${name} | ${count} | ${share(count)} |`);
    }
  }
  lines.push(
    '',
    '## Hot functions',
    '',
    'Self counts samples in the function. Inclusive also counts samples inside calls it makes. Rows can overlap.',
    '',
    '| Function | Location | Self | Inclusive |',
    '| --- | --- | ---: | ---: |'
  );
  const functionRow = ({ name, location, self, inclusive }) =>
    `| ${cell(name)} | ${cell(location || 'Native / unknown')} | ${share(self)} | ${share(inclusive)} |`;
  lines.push(...result.functions.slice(0, 10).map(functionRow));
  lines.push(
    '',
    '## Functions including callees',
    '',
    'These entry points are ranked by how often they appear anywhere in the sampled stack.',
    '',
    '| Function | Location | Self | Inclusive |',
    '| --- | --- | ---: | ---: |'
  );
  lines.push(
    ...result.functions
      .slice()
      .sort((a, b) => b.inclusive - a.inclusive)
      .slice(0, 10)
      .map(functionRow)
  );
  lines.push(
    '',
    '## Most sampled stacks outside the editor',
    '',
    'The last five frames are shown from caller to sampled function.',
    '',
    '| Caller → sampled function | Share |',
    '| --- | ---: |'
  );
  lines.push(
    ...result.stacks
      .slice(0, 8)
      .map(({ count, path }) => `| ${cell(path)} | ${share(count)} |`)
  );
  lines.push(
    '',
    baseline
      ? 'Read changes as percentage points of samples. Compare repeated captures with the same scene, inputs, platform, and capture settings.'
      : 'Provide a reference capture from the same workload to investigate excess cost or regressions.',
    'Use a representative scene and frame measurements before judging overall game performance. CPU samples do not measure GPU timings.',
    ''
  );
  return lines.join('\n');
};

if (require.main === module) {
  (async () => {
    const [currentPath, baselinePath, ...extra] = process.argv.slice(2);
    if (!currentPath || extra.length) {
      throw new Error(
        'Usage: node profile-analysis.js current.cpuprofile [reference.cpuprofile]'
      );
    }
    const current = analyzeProfile(
      JSON.parse(await readFile(currentPath, 'utf8'))
    );
    const baseline = baselinePath
      ? analyzeProfile(JSON.parse(await readFile(baselinePath, 'utf8')))
      : undefined;
    process.stdout.write(formatReport(current, baseline));
  })().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}

module.exports = { analyzeProfile, formatReport };
