const { writeFile } = require('node:fs/promises');
const { expect } = require('@playwright/test');

const collectFrames = (preview, count, markTimeline = false) =>
  preview.evaluate(
    async ({ count, markTimeline }) => {
      const timestamps = [];
      for (let frame = 0; frame < count; frame++) {
        timestamps.push(
          await new Promise((resolve) => requestAnimationFrame(resolve))
        );
        if (markTimeline && frame === 0)
          performance.mark('GDevelop preview start');
      }
      if (markTimeline) performance.mark('GDevelop preview end');
      return timestamps.slice(1).map((time, index) => time - timestamps[index]);
    },
    { count, markTimeline }
  );

const recordPreviewTrace = async (
  preview,
  cdp,
  testInfo,
  expectedShadowCache
) => {
  const traceEvents = [];
  const onTraceData = ({ value }) => traceEvents.push(...value);
  await preview.bringToFront();
  await collectFrames(preview, 60);
  let shadowCacheEnabled;
  if (expectedShadowCache !== undefined) {
    shadowCacheEnabled = await preview.evaluate(() => {
      const scene = globalThis.playwrightSceneStack.getCurrentScene();
      const world = scene.getLayer('').getRenderer().getThreeScene();
      const light = world.children.find((object) => object.isDirectionalLight);
      const renderer = scene.getGame().getRenderer().getThreeRenderer();
      return !!globalThis.gdjs.DirectionalShadowCache.getStats(renderer, light);
    });
    expect(shadowCacheEnabled).toBe(expectedShadowCache);
  }
  const { frameTree } = await cdp.send('Page.getFrameTree');
  cdp.on('Tracing.dataCollected', onTraceData);

  let frameIntervalsMs;
  try {
    await cdp.send('Tracing.start', {
      transferMode: 'ReportEvents',
      traceConfig: {
        includedCategories: [
          'devtools.timeline',
          'disabled-by-default-devtools.timeline',
          'disabled-by-default-devtools.timeline.frame',
          'toplevel',
          'blink.user_timing',
          'cc',
          'viz',
          'gpu',
          'disabled-by-default-gpu.service',
        ],
      },
    });
    try {
      frameIntervalsMs = await collectFrames(preview, 180, true);
    } finally {
      const complete = new Promise((resolve) =>
        cdp.once('Tracing.tracingComplete', resolve)
      );
      await Promise.all([cdp.send('Tracing.end'), complete]);
    }
  } finally {
    cdp.off('Tracing.dataCollected', onTraceData);
  }

  const tracePath = testInfo.outputPath('game-preview-performance.json');
  await writeFile(tracePath, JSON.stringify({ traceEvents }));
  await testInfo.attach('Preview performance timeline', {
    path: tracePath,
    contentType: 'application/json',
  });

  const framePath = testInfo.outputPath('game-preview-frames.json');
  await writeFile(
    framePath,
    JSON.stringify(
      { frameId: frameTree.frame.id, shadowCacheEnabled, frameIntervalsMs },
      null,
      2
    )
  );
  await testInfo.attach('Preview animation frame intervals', {
    path: framePath,
    contentType: 'application/json',
  });
  expect(frameIntervalsMs).toHaveLength(179);
  expect(
    traceEvents.some(({ name }) => name === 'GDevelop preview start')
  ).toBe(true);
  expect(traceEvents.some(({ name }) => name === 'GDevelop preview end')).toBe(
    true
  );
};

module.exports = { collectFrames, recordPreviewTrace };
