// Opt-in fixture. Only test-owned passes are replaced. No project settings are written.
async function runCourtyard({
  pixi,
  view,
  studio,
  layer,
  width,
  height,
  mode,
}) {
  const gl = pixi.gl;
  const device = studioDevice(gl);
  const original = view.passes;
  const filters = layer.getRendererEffects();
  const ao = filters.SSAO.pass,
    bloom = filters.Bloom.pass;
  const active = original.filter((p) => p.enabled);
  expect(active.length).to.be(2);
  expect(active[0]).to.be(ao);
  expect(active[1]).to.be(bloom);
  expect(view.toneMapping).to.be('aces');
  expect(studio.sun.shadow.cascades).to.be(3);
  expect(ao.samples).to.be(12);
  expect(gl.drawingBufferWidth).to.be(width);
  expect(gl.drawingBufferHeight).to.be(height);

  const settings = {
    radius: ao.radius,
    intensity: ao.intensity,
    maxDistance: ao.maxDistance,
    bias: ao.bias,
    power: ao.power,
    blurStep: ao.blurStep,
    samples: ao.samples,
    resolution: 1,
    sceneNormals: false,
  };
  const info = {
    scenario: 'courtyard-v1',
    width,
    height,
    device,
    browser: navigator.userAgent,
    msaa: gl.getContextAttributes().antialias,
    dpr: devicePixelRatio,
    exposure: view.exposure,
    curve: view.toneMapping,
    shadowQuality: view.shadowQuality,
    shadowFilter: view.shadowFilter,
    cascades: studio.sun.shadow.cascades,
  };
  const owned = [];
  const variants = [
    { name: 'direct', passes: [] },
    { name: 'bloom', passes: [bloom] },
    { name: 'ao', passes: [ao], settings },
    { name: 'reference', passes: [ao, bloom], settings },
  ];
  function candidate(name, overrides) {
    const options = { ...settings, ...overrides };
    const pass = new PIXI3D.SsaoEffect(options);
    owned.push(pass);
    variants.push({ name, passes: [pass, bloom], settings: options });
  }
  const render = (distance) => {
    studio.moveCamera(distance);
    pixi.render({ container: view, clear: true });
  };
  function select(variant) {
    view.passes = variant.passes;
    expect(view.passes.length).to.be(variant.passes.length);
    view.passes.forEach((pass, i) => {
      expect(pass).to.be(variant.passes[i]);
      expect(pass.enabled).to.be(true);
    });
  }
  const describeVariant = (v) => ({
    ...info,
    variant: v.name,
    ao: v.settings || null,
    bloom: v.passes.includes(bloom)
      ? {
          threshold: bloom.threshold,
          radius: bloom.radius,
          intensity: bloom.intensity,
        }
      : null,
  });

  // All samples are at paired poses. Two short moves near each cascade
  // boundary expose changes that a single full-scene difference can hide.
  const targetDepths = [15, 12.29, 12.26, 12.23, 9, 5.4, 5.37, 5.34, 4];
  // The camera is offset sideways and above the target in studio.moveCamera.
  const poses = targetDepths.map((depth) =>
    Math.sqrt((depth ** 2 - 0.45 ** 2) / (1 + 0.16 ** 2))
  );
  function capture(distance, name) {
    render(distance);
    const pixels = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    expect(gl.getError()).to.be(gl.NO_ERROR);
    studioMetrics.requireContent(pixels);
    if (name)
      window.__karma__.info({
        studio: {
          name: 'courtyard-' + height + '-' + name,
          data: pixi.canvas.toDataURL('image/png').split(',')[1],
        },
      });
    return pixels;
  }
  async function audit() {
    const reference = variants.find((v) => v.name === 'reference');
    select(reference);
    render(poses[0]);
    const baseline = poses.map((d, i) =>
      capture(d, i === 4 ? 'reference' : null)
    );
    const repeat = capture(poses[0]);
    const stable = studioMetrics.compare(baseline[0], repeat, width, height);
    expect(stable.max).to.be.lessThan(3);
    expect(stable.alphaMax).to.be(0);
    expect(
      studioMetrics.compare(baseline[0], baseline.at(-1), width, height).changed
    ).to.be.greaterThan(width * height * 0.1);
    for (const variant of variants) {
      select(variant);
      render(poses[0]);
      let previous = null,
        totalChanged = 0;
      for (const [i, distance] of poses.entries()) {
        const a = baseline[i],
          b = capture(
            distance,
            i === 4 && variant !== reference ? variant.name + '-paired' : null
          );
        const result = studioMetrics.compare(a, b, width, height, previous);
        window.__karma__.info({
          comparison: {
            ...describeVariant(variant),
            pose: i,
            cameraZ: distance,
            targetDepth: targetDepths[i],
            ...result,
          },
        });
        expect(result.alphaMax).to.be(0);
        totalChanged += result.changed;
        if (variant === reference || variant.name === 'native') {
          expect(result.max).to.be.lessThan(3);
        }
        previous = { a, b };
      }
      if (['direct', 'bloom', 'ao'].includes(variant.name))
        expect(totalChanged).to.be.greaterThan(100);
      console.log('Court comparison', height, variant.name, totalChanged);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  }
  async function profile() {
    const full = mode === 'full';
    const warm = full ? 120 : 12,
      frames = full ? 600 : 48,
      rounds = full ? 5 : 3;
    const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const trials = variants.filter((v) => v.name !== 'native');
    const distances = Array.from(
      { length: frames },
      (_, i) => 9.5 + 5.5 * Math.cos((i * 2 * Math.PI) / frames)
    );
    // No pixel reads, screenshots, logging, or instrumentation inside render.
    for (let round = 0; round < rounds; round++) {
      const order = round % 2 ? trials.slice().reverse() : trials;
      for (const [position, variant] of order.entries()) {
        select(variant);
        const result = await studioMetrics.measure({
          gl,
          ext,
          warm,
          frames,
          render: (i) => render(distances[(i + frames) % frames]),
        });
        window.__karma__.info({
          timing: {
            ...describeVariant(variant),
            round,
            position,
            warm,
            frames,
            ...result,
          },
        });
      }
    }
  }
  try {
    if (mode === 'audit') candidate('native', {});
    candidate('scale75', { resolution: 0.75 });
    candidate('scale50', { resolution: 0.5 });
    candidate('samples8', { samples: 8 });
    candidate('normals', { sceneNormals: true });
    if (mode === 'audit') await audit();
    else await profile();
  } finally {
    view.passes = original;
    for (const pass of owned) pass.destroy();
  }
}
