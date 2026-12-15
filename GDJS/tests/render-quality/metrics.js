// Shared by browser fixtures and Node fault-injection tests.
const studioMetrics = (() => {
  function summary(values) {
    if (!values.length) return null;
    if (values.some((v) => !Number.isFinite(v) || v < 0))
      throw Error('Invalid timing sample');
    const sorted = values.slice().sort((a, b) => a - b);
    const n = sorted.length;
    return {
      median: (sorted[(n - 1) >> 1] + sorted[n >> 1]) / 2,
      p95: sorted[Math.ceil(n * 0.95) - 1],
      p99: sorted[Math.ceil(n * 0.99) - 1],
      samples: n,
    };
  }

  // Read disjoint state and available results only outside the timed interval.
  // An incomplete run retains its raw samples for diagnosis, never a GPU score.
  async function measure({
    gl,
    ext,
    warm,
    frames,
    render,
    wait = () => new Promise((resolve) => requestAnimationFrame(resolve)),
  }) {
    const raw = { cpuMs: [], gpuMs: [], frameIntervalMs: [] };
    const pending = [];
    let discarded = 0;
    function check() {
      if (gl.isContextLost())
        throw Error('WebGL context lost during measurement');
    }
    function drain() {
      if (!ext) return;
      const disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT);
      while (
        pending.length &&
        (disjoint ||
          gl.getQueryParameter(pending[0], gl.QUERY_RESULT_AVAILABLE))
      ) {
        const query = pending.shift();
        try {
          if (disjoint) discarded++;
          else
            raw.gpuMs.push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6);
        } finally {
          gl.deleteQuery(query);
        }
      }
    }
    check();
    // Pace warm-up like the trial. Submitting a whole warm-up in one task
    // can leave a backlog of GPU work at the first measured frame.
    for (let i = 0; i < warm; i++) {
      await wait();
      check();
      render(i - warm);
    }
    let last = await wait();
    try {
      for (let i = 0; i < frames; i++) {
        check();
        drain();
        if (ext) {
          const q = gl.createQuery();
          if (!q) throw Error('Could not allocate GPU timer');
          pending.push(q);
          gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
        }
        try {
          const start = performance.now();
          render(i);
          raw.cpuMs.push(performance.now() - start);
        } finally {
          if (ext) gl.endQuery(ext.TIME_ELAPSED_EXT);
        }
        const now = await wait();
        raw.frameIntervalMs.push(now - last);
        last = now;
      }
      drain();
      for (let i = 0; i < 12 && pending.length; i++) {
        await wait();
        drain();
      }
      check();
      const status = !ext
        ? 'unavailable'
        : raw.gpuMs.length === frames
          ? 'complete'
          : 'incomplete';
      return {
        warmupMode: 'animation-frame',
        raw,
        timer: {
          status,
          discarded,
          unresolved: pending.length,
          valid: raw.gpuMs.length,
        },
        cpuMs: summary(raw.cpuMs),
        gpuMs: status === 'complete' ? summary(raw.gpuMs) : null,
        frameIntervalMs: summary(raw.frameIntervalMs),
      };
    } finally {
      for (const query of pending) gl.deleteQuery(query);
    }
  }

  function requireContent(pixels) {
    // Comparing against one assumed background color also accepts solid black.
    let different = 0;
    for (let i = 4; i < pixels.length; i += 4) {
      const delta = Math.max(
        Math.abs(pixels[i] - pixels[0]),
        Math.abs(pixels[i + 1] - pixels[1]),
        Math.abs(pixels[i + 2] - pixels[2])
      );
      if (delta > 4 && ++different > 100) return;
    }
    throw Error('No visible scene content');
  }

  // readPixels starts at bottom left. Report tile coordinates from top left.
  function compare(a, b, width, height, previous) {
    const size = width * height;
    if (
      !size ||
      a.length !== 4 * size ||
      b.length !== a.length ||
      (previous &&
        (previous.a.length !== a.length || previous.b.length !== a.length))
    )
      throw Error('Invalid image dimensions');
    const tile = 32,
      cols = Math.ceil(width / tile);
    const sums = new Float64Array(cols * Math.ceil(height / tile));
    let sum = 0,
      max = 0,
      changed = 0,
      alphaMax = 0,
      temporalSum = 0,
      temporalMax = 0;
    for (let y = 0; y < height; y++) {
      const start = 4 * (height - 1 - y) * width;
      const row = (y >> 5) * cols;
      for (let x = 0; x < width; x++) {
        const i = start + 4 * x;
        let delta = 0,
          residual = 0;
        for (let c = i; c < i + 3; c++) {
          const diff = b[c] - a[c];
          delta = Math.max(delta, Math.abs(diff));
          if (previous)
            residual = Math.max(
              residual,
              Math.abs(diff - (previous.b[c] - previous.a[c]))
            );
        }
        alphaMax = Math.max(alphaMax, Math.abs(a[i + 3] - b[i + 3]));
        if (delta > 2) changed++;
        sum += delta;
        max = Math.max(max, delta);
        sums[row + (x >> 5)] += delta;
        temporalSum += residual;
        temporalMax = Math.max(temporalMax, residual);
      }
    }
    let worst = { x: 0, y: 0, mean: 0 };
    sums.forEach((total, k) => {
      const x = (k % cols) * tile,
        y = Math.floor(k / cols) * tile;
      const mean =
        total / (Math.min(tile, width - x) * Math.min(tile, height - y));
      if (mean > worst.mean) worst = { x, y, mean };
    });
    return {
      mean: sum / size,
      max,
      changed,
      alphaMax,
      worst,
      temporalMean: previous ? temporalSum / size : null,
      temporalMax: previous ? temporalMax : null,
    };
  }
  return { summary, measure, compare, requireContent };
})();
if (typeof module !== 'undefined') module.exports = studioMetrics;
