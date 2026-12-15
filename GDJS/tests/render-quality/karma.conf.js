// Run from GDJS/tests with node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run
const path = require('path');
const fs = require('fs');
const os = require('os');

module.exports = (config) => {
  const hardware = config.hardwareGpu;
  const adapter = config.adapterLuid;
  if (
    hardware &&
    (typeof hardware !== 'string' || !hardware.trim() || config.softwareGpu)
  ) {
    throw new Error(
      'Use --hardware-gpu with an expected GPU name, e.g. NVIDIA.'
    );
  }
  if (
    adapter !== undefined &&
    (!hardware || !/^-?\d+,\d+$/.test(adapter) || process.platform !== 'win32')
  ) {
    throw new Error(
      'Use --adapter-luid high,low with --hardware-gpu on Windows.'
    );
  }
  if (config.softwareGpu && !config.webgpuProbe) {
    throw new Error('The software WebGPU launcher requires --webgpu-probe.');
  }
  if (
    [
      config.groupProfile,
      config.cubeProfile,
      config.effectProfile,
      config.webgpuProbe,
      config.courtyard,
      config.propertyAudit,
    ].filter(Boolean).length > 1
  ) {
    throw new Error('Choose a single studio mode per run.');
  }
  const benchmark = config.groupProfile || config.cubeProfile || config.effectProfile;
  if (benchmark && !['quick', 'full'].includes(benchmark)) {
    throw new Error('Choose quick or full for the benchmark profile.');
  }
  config.grep = benchmark ? '^Cube3D rendering' : '^3D quality studio';
  if (config.webgpuProbe) config.grep = 'matches display-space grading';
  if (config.courtyard) {
    if (!['audit', 'quick', 'full'].includes(config.courtyard))
      throw new Error('Choose audit, quick or full for --courtyard.');
    config.grep = '^3D quality studio moving courtyard';
  }
  if (config.propertyAudit) config.grep = '^Editor effect contracts';
  require('../karma.conf.js')(config);
  const additionalFiles = [];
  let descriptors;
  if (config.propertyAudit) {
    descriptors = JSON.parse(
      require('node:child_process').execFileSync(
        process.execPath,
        [path.join(__dirname, 'property-metadata.cjs')],
        { encoding: 'utf8' }
      )
    );
    const built = config.gdjsRuntimePath || 'newIDE/app/resources/GDJS/Runtime';
    if (!config.pixiMigration)
      additionalFiles.push(built + '/Extensions/3D/Skybox.js');
    const effects = path.resolve(__dirname, '../../../Extensions/Effects');
    for (const file of fs
      .readdirSync(effects)
      .filter((f) => f.endsWith('-pixi-filter.ts'))) {
      const script = 'Extensions/Effects/' + file.slice(0, -3) + '.js';
      if (
        !config.files.some((f) =>
          (typeof f === 'string' ? f : f.pattern).endsWith(script)
        )
      )
        additionalFiles.push(built + '/' + script);
    }
  }
  const output = fs.mkdtempSync(path.join(os.tmpdir(), 'gdjs-studio-'));
  console.log('Studio captures:', output);
  function CaptureReporter() {
    const captures = new Set();
    let trials = 0,
      comparisons = 0;
    this.onRunComplete = (_, results) => {
      fs.writeFileSync(
        path.join(output, 'run.json'),
        JSON.stringify(
          {
            version: 2,
            time: new Date().toISOString(),
            mode: config.groupProfile ? 'groups' : config.propertyAudit
              ? 'properties'
              : config.courtyard
                ? 'courtyard'
                : config.webgpuProbe
                  ? 'webgpu'
                  : config.effectProfile
                    ? 'effects'
                    : config.cubeProfile
                      ? 'cubes'
                      : 'studio',
            profile: config.courtyard || benchmark,
            bothSizes: !!config.bothSizes,
            hardware,
            adapter,
            success: results.success,
            failed: results.failed,
            trials,
            comparisons,
            captures: captures.size,
          },
          null,
          2
        )
      );
    };
    this.onBrowserInfo = (_, info) => {
      if (info.timing) {
        trials++;
        fs.appendFileSync(
          path.join(output, 'timings.jsonl'),
          JSON.stringify(info.timing) + '\n'
        );
      }
      if (info.comparison) {
        comparisons++;
        fs.appendFileSync(
          path.join(output, 'comparisons.jsonl'),
          JSON.stringify(info.comparison) + '\n'
        );
      }
      const shot = info.studio;
      if (!shot || !/^[a-z0-9-]+$/.test(shot.name)) return;
      if (captures.has(shot.name))
        throw Error('Duplicate capture ' + shot.name);
      captures.add(shot.name);
      fs.writeFileSync(
        path.join(output, shot.name + '.png'),
        Buffer.from(shot.data, 'base64')
      );
    };
  }
  config.set({
    client: {
      ...config.client,
      descriptors,
      profile: benchmark,
      courtyard: config.courtyard,
      effects: !!config.effectProfile,
      groups: !!config.groupProfile,
      webgpuProbe: !!config.webgpuProbe,
      hardwareGpu: hardware,
      bothSizes: !!config.bothSizes,
    },
    basePath: path.resolve(__dirname, '../../..'),
    browsers: [
      hardware
        ? 'StudioHardwareGpu'
        : config.softwareGpu
          ? 'StudioSoftwareGpu'
          : 'ChromeHeadless',
    ],
    customLaunchers: {
      ...config.customLaunchers,
      // ChromeHeadless in karma-chrome-launcher appends --disable-gpu.
      StudioHardwareGpu: {
        base: 'Chrome',
        flags: [
          '--headless',
          '--enable-gpu',
          '--disable-backgrounding-occluded-windows',
          ...(adapter
            ? ['--use-angle=d3d11', '--use-adapter-luid=' + adapter]
            : []),
        ],
      },
      StudioSoftwareGpu: {
        base: 'ChromeHeadless',
        flags: ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader'],
      },
    },
    browserNoActivityTimeout: 120000,
    pingTimeout: 120000,
    middleware: [],
    preprocessors: {
      ...config.preprocessors,
      ...(config.webgpuProbe && {
        '**/pixi-renderers/pixi-3d.js': ['dualBackend'],
      }),
    },
    plugins: [
      ...config.plugins,
      {
        'preprocessor:dualBackend': [
          'factory',
          function () {
            return (_content, _file, done) => {
              const {
                buildPixi3DBundle,
              } = require('../../scripts/build-pixi-bundles');
              buildPixi3DBundle({ webgpuProbe: true }).then(
                (text) => done(null, text),
                done
              );
            };
          },
        ],
      },
      { 'reporter:studio': ['type', CaptureReporter] },
    ],
    reporters: ['dots', 'studio'],
    files: [
      ...config.files.filter((file) => {
        const pattern = typeof file === 'string' ? file : file.pattern;
        return (
          !pattern.endsWith('.spec.js') &&
          !pattern.endsWith('GDJS/tests/tests/**/*.js')
        );
      }),
      ...additionalFiles,
      './GDJS/tests/render-quality/device.js',
      './GDJS/tests/render-quality/metrics.js',
      ...(config.courtyard ? ['./GDJS/tests/render-quality/courtyard.js'] : []),
      config.propertyAudit
        ? './GDJS/tests/render-quality/property-audit.js'
        : benchmark
          ? './GDJS/tests/render-quality/benchmark.js'
          : './GDJS/tests/render-quality/studio.js',
    ],
  });
};
