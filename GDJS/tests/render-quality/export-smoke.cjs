const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../..');
const build = path.join(root, 'newIDE/app/resources/GDJS');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gdjs-export-'));
const out = path.join(dir, 'game');
const normalize = (value) => value.replaceAll('\\', '/');

async function verifyPage(html) {
  const dpr = Number(process.env.GDJS_TEST_DPR || 1);
  assert(Number.isFinite(dpr) && dpr > 0);
  const http = require('node:http');
  const { spawn } = require('node:child_process');
  const chrome =
    process.env.CHROME_BIN ||
    (process.platform === 'win32'
      ? path.join(
          process.env.ProgramFiles,
          'Google/Chrome/Application/chrome.exe'
        )
      : 'google-chrome');
  const { promise, resolve, reject } = Promise.withResolvers();
  const mime = {
    '.png': 'image/png',
    '.js': 'text/javascript',
    '.wasm': 'application/wasm',
    '.json': 'application/json',
  };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/result') {
      res.end();
      const message = url.searchParams.get('message');
      if (message === 'ready') resolve();
      else reject(new Error(message));
      return;
    }
    if (url.pathname === '/') {
      res.setHeader('Content-Type', 'text/html');
      res.end(html.replace('EXPECTED_DPR', String(dpr)));
      return;
    }
    const file = path.resolve(out, '.' + decodeURIComponent(url.pathname));
    if (
      !file.startsWith(out + path.sep) ||
      !fs.existsSync(file) ||
      !fs.statSync(file).isFile()
    ) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader(
      'Content-Type',
      mime[path.extname(file)] || 'application/octet-stream'
    );
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const browser = spawn(
    chrome,
    [
      '--headless',
      '--force-device-scale-factor=' + dpr,
      '--no-first-run',
      '--no-default-browser-check',
      '--user-data-dir=' + path.join(dir, 'profile'),
      'http://127.0.0.1:' + server.address().port + '/',
    ],
    { windowsHide: true, stdio: 'ignore' }
  );
  browser.on('error', reject);
  browser.on('exit', (code) => reject(new Error('Chrome exited: ' + code)));
  const timeout = setTimeout(
    () => reject(new Error('No rendered frame within 30s')),
    30000
  );
  try {
    await promise;
    console.log(
      'Exported world passed storage, unload and WebGL recovery checks at DPR ' +
        dpr
    );
  } finally {
    clearTimeout(timeout);
    browser.kill();
    server.close();
    server.closeAllConnections();
  }
}

async function main() {
  const gd = await require(
    path.join(root, 'Binaries/embuild/GDevelop.js/libGD.js')
  )();
  const extension = require(
    path.join(root, 'Extensions/3D/JsExtension.js')
  ).createExtension((s) => s, gd);
  gd.JsPlatform.get().addNewExtension(extension);
  const project = gd.ProjectHelper.createNewGDJSProject();
  const scene = project.insertNewLayout('World', 0);
  scene.getLayerAt(0).setRenderingType('3d');
  const main = scene.addSceneCamera('Main');
  assert(main.setPose(23, -8, 120, 0, 0, 0));
  assert(main.setOptics(2, 480));
  const overhead = scene.duplicateSceneCamera(
    main.getPersistentUuid(),
    'Survey'
  );
  assert(overhead.setPose(130, 90, 420, 5, -10, 35));
  assert(overhead.setProjection(true, 70, 1, 8000));
  assert(overhead.setOptics(1.5, 900));
  scene.getLayers().insertNewLayer('Props', 1);
  scene.getLayer('Props').setRenderingType('3d');
  scene.getLayers().insertNewLayer('HUD', 2);
  const sun = scene.getEnvironmentEffects().insertNewEffect('Sun', 0);
  sun.setEffectType('Scene3D::DirectionalLight');
  sun.setDoubleParameter('intensity', 1.65);
  sun.setBooleanParameter('isCastingShadow', true);
  const shadows = scene.getEnvironmentEffects().insertNewEffect('Shadows', 1);
  shadows.setEffectType('Scene3D::ShadowSettings');
  shadows.setBooleanParameter('shadowsEnabled', true);
  assert(project.shareEnvironment(scene, 'Daylight'));
  const secondScene = project.insertNewLayout('Second', 1);
  secondScene.getLayerAt(0).setRenderingType('3d');
  secondScene.addSceneCamera('Overhead');
  assert(project.linkEnvironment(secondScene, scene.getEnvironmentId()));
  const demo = project.insertNewLayout('CameraDemo', 2);
  demo.getLayerAt(0).setRenderingType('3d');
  demo.getLayers().insertNewLayer('HUD', 1);
  const first = demo.addSceneCamera('Eyes');
  const third = demo.addSceneCamera('Chase');
  const security = demo.addSceneCamera('Security');
  for (const camera of [first, third, security])
    assert(camera.setPose(0, 0, 600, 0, 0, 0));
  const white = new gd.ImageResource();
  white.setName('white');
  white.setFile(
    normalize(
      path.join(root, 'GDJS/tests/games/custom-object-conversions-3d/white.png')
    )
  );
  assert(project.getResourcesManager().addResource(white));
  white.delete();
  function addBox(name, tint, index) {
    const box = demo
      .getObjects()
      .insertNewObject(project, 'Scene3D::Cube3DObject', name, index);
    const config = box.getConfiguration();
    for (const face of ['top', 'bottom', 'front', 'back', 'left', 'right'])
      assert(config.updateProperty(face + 'FaceResourceName', 'white'));
    assert(config.updateProperty('tint', tint));
    assert(config.updateProperty('isCastingShadow', '1'));
    assert(config.updateProperty('isReceivingShadow', '1'));
  }
  addBox('Player', '32;120;210', 0);
  const player = demo.getInitialInstances().insertNewInitialInstance();
  player.setObjectName('Player');
  player.setX(50);
  player.setY(70);
  assert(project.linkEnvironment(demo, scene.getEnvironmentId()));
  addBox('Floor', '219;213;195', 1);
  const ground = demo.getInitialInstances().insertNewInitialInstance();
  ground.setObjectName('Floor');
  ground.setX(-500);
  ground.setY(-500);
  ground.setZ(-20);
  ground.setHasCustomSize(true);
  ground.setHasCustomDepth(true);
  ground.setCustomWidth(1400);
  ground.setCustomHeight(1400);
  ground.setCustomDepth(20);
  const demoEvent = gd.asStandardEvent(
    demo
      .getEvents()
      .insertNewEvent(project, 'BuiltinCommonInstructions::Standard', 0)
  );
  const literal = (camera) => JSON.stringify(camera.getPersistentUuid());
  function instruction(list, type, ...parameters) {
    const action = new gd.Instruction();
    action.setType('Scene3D::' + type);
    action.setParametersCount(parameters.length + 1);
    parameters.forEach((value, i) => action.setParameter(i + 1, value));
    list.insert(action, list.size());
    action.delete();
  }
  instruction(demoEvent.getConditions(), 'CameraActive', literal(first));
  const actions = demoEvent.getActions();
  instruction(
    actions,
    'AttachCamera',
    literal(first),
    'Player',
    '0',
    '0',
    '30'
  );
  instruction(
    actions,
    'FollowCamera',
    literal(third),
    'Player',
    '0',
    '-300',
    '150'
  );
  instruction(actions, 'AimCameraAtObject', literal(third), 'Player');
  instruction(
    actions,
    'SetCameraPosition',
    literal(security),
    '450',
    '-250',
    '800'
  );
  instruction(actions, 'AimCameraAtObject', literal(security), 'Player');
  instruction(actions, 'CutCamera', literal(third));
  instruction(
    actions,
    'BlendCamera',
    '"name:" + "Security"',
    '0.1',
    '"smooth"'
  );
  const adapter = new gd.AbstractFileSystemJS();
  function checked(file) {
    const relative = path.relative(dir, file);
    if (path.isAbsolute(relative) || relative.startsWith('..'))
      throw Error(file);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    return file;
  }
  Object.assign(adapter, {
    getTempDir: () => normalize(dir) + '/',
    mkDir(folder) {
      fs.mkdirSync(checked(folder), { recursive: true });
      return true;
    },
    clearDir(folder) {
      assert(!fs.existsSync(checked(folder)) || !fs.readdirSync(folder).length);
      return true;
    },
    fileNameFrom: (p) => path.basename(p),
    dirNameFrom: (p) => normalize(path.dirname(p)),
    makeAbsolute: (p, base) => normalize(path.resolve(base, p)),
    makeRelative: (p, base) => normalize(path.relative(base, p)),
    isAbsolute: (p) => path.isAbsolute(p),
    dirExists: fs.existsSync,
    fileExists: fs.existsSync,
    readDir: () => new gd.VectorString(),
    readFile: (file) => fs.readFileSync(file, 'utf8'),
    writeToFile(file, content) {
      fs.writeFileSync(checked(file), content);
      return true;
    },
    copyFile(src, dest) {
      fs.copyFileSync(src, checked(dest));
      return true;
    },
  });
  const exporter = new gd.Exporter(adapter, normalize(build));
  const options = new gd.ExportOptions(project, normalize(out));
  try {
    assert(exporter.exportWholePixiProject(options));
    console.log(out);
    const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
    assert(html.includes('pixi-renderers/pixi-3d.js'));
    assert(html.includes('Extensions/3D/DirectionalLight.js'));
    assert(html.includes('game.startGameLoop();'));
    assert(!html.includes('InGameEditor/WorldGrid3D.js'));
    assert(!html.includes('InGameEditor/CameraHelpers3D.js'));
    assert(!html.includes('InGameEditor/CameraNavigation3D.js'));
    assert(!html.includes('InGameEditor/InGameEditor.js'));
    // Instrument the HTTP response only. Keep the exported files intact.
    await verifyPage(
      html
        .replace(
          '<head>',
          `<head><script>
      function report(message) { fetch('/result?message=' + encodeURIComponent(message)); }
      addEventListener('error', event => report(event.message));
      addEventListener('unhandledrejection', event => report(String(event.reason)));
    </script>`
        )
        .replace(
          'game.startGameLoop();',
          `game.startGameLoop();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (window.devicePixelRatio !== EXPECTED_DPR) return report('Unexpected DPR ' + window.devicePixelRatio);
        const scene = game.getSceneStack().getCurrentScene();
        const world = scene.getRenderer().getSceneView3D();
        if (!world || !world.hasEffect('Sun') || !world.isEffectEnabled('Sun'))
          return report('Missing scene light');
        if (scene.getLayer('').getRenderer().getView3D() !== world.view ||
            scene.getLayer('Props').getRenderer().getView3D() !== world.view ||
            scene.getLayer('HUD').getRenderer().getView3D())
          return report('Incorrect view ownership');
        const [main, survey] = gdjs.projectData.layouts[0].sceneCameras;
        const group = scene.getLayer('Props');
        if (scene.getActiveSceneCameraId() !== main.persistentUuid ||
            group.getCameraX() !== 23 || group.getCameraY() !== -8 ||
            group.getCameraZ(null) !== 120 || group.getCameraZoom() !== 2)
          return report('Export lost the starting pose');
        if (!scene.setActiveSceneCameraId(survey.persistentUuid) ||
            group.getCameraZ(null) !== 420 || group.getCameraRotation() !== 35 ||
            Math.abs(group.getCameraRotationY() + 10) > 1e-5 ||
            Math.abs(group.getCameraRotationX() - 5) > 1e-5 ||
            world.view.camera.mode !== 'orthographic' ||
            world.view.camera.zoom !== 1.5 ||
            Math.abs(world.view.camera.orthographicSize -
              450 * group.getWidth() / group.getHeight() * scene.getRenderer3DInverseWorldScale()) > 1e-5)
          return report('Export lost the alternate pose or lens');
        group.setCameraX(-80);
        if (survey.x !== 130 || !scene.setActiveSceneCameraId(main.persistentUuid) ||
            group.getCameraX() !== 23 || world.view.camera.mode !== 'perspective')
          return report('Camera edits leaked into defaults or another camera');
        const actions = gdjs.evtTools.camera;
        const storage = gdjs.evtTools.storage;
        const read = scene => actions.getEnvironmentEffectNumber(scene,'Sun','intensity');
        const write = value => actions.setEnvironmentEffectDoubleParameter(scene,'Sun','intensity',value);
        if (read(scene) !== 1.65) return report('Missing default intensity');
        write(2.5);
        if (read(scene) !== 2.5 || actions.getAuthoredEnvironmentEffectNumber(scene,'Sun','intensity') !== 1.65)
          return report('Authored and effective values were not independent');
        const second = new gdjs.RuntimeScene(game);
        const secondData = gdjs.projectData.layouts.find(layout => layout.name === 'Second');
        if (!secondData || secondData.environmentId || gdjs.projectData.environments)
          return report('Unresolved project environment in game');
        second.loadFromScene({ sceneData:secondData,usedExtensionsWithVariablesData:[] });
        const secondWorld = second.getRenderer().getSceneView3D();
        actions.setEnvironmentEffectBooleanParameter(scene, 'Shadows', 'shadowsEnabled', false);
        world.updateEnvironment();
        secondWorld.updateEnvironment();
        const sunCasts = view => view.root.children.find(
          child => child instanceof PIXI3D.DirectionalLight
        ).castShadow;
        if (sunCasts(world.view) || !sunCasts(secondWorld.view) ||
            actions.isEnvironmentEffectEnabled(scene, 'Shadows') ||
            !actions.isEnvironmentEffectEnabled(second, 'Shadows'))
          return report('Shadow switch leaked into another scene instance');
        actions.setEnvironmentEffectBooleanParameter(scene, 'Shadows', 'shadowsEnabled', true);
        world.updateEnvironment();
        if (!sunCasts(world.view)) return report('Sun failed to resume casting');
        const spatial = second.getLayer('');
        const lens = spatial.getRenderer().getCamera3D();
        spatial.setCameraX(23);
        spatial.setCameraY(-8);
        spatial.setCameraZ(120, 45);
        spatial.setCamera3DFieldOfView(72);
        spatial.setCameraZoom(2);
        const scale = second.getRenderer3DInverseWorldScale();
        if (lens.zoom !== 2 || lens.fov !== 72 ||
            Math.abs(lens.position.x - 23 * scale) > 1e-5 ||
            Math.abs(lens.position.y - 8 * scale) > 1e-5 ||
            Math.abs(lens.position.z - 120 * scale) > 1e-5)
          return report('Optical change moved the camera');
        if (read(second) !== 1.65 || read(scene) !== 2.5) return report('Local override leaked');
        storage.writeNumberInJSONFile('render-test','sun',read(scene));
        storage.unloadJSONFile('render-test');
        write(1);
        const variable = new gdjs.Variable();
        storage.readNumberFromJSONFile('render-test','sun',null,variable);
        write(variable.getAsNumber());
        if (read(scene) !== 2.5) return report('Storage restore failed');
        storage.clearJSONFile('render-test');
        second.unloadScene();
        const demo=new gdjs.RuntimeScene(game);
        demo.loadFromScene({sceneData:gdjs.projectData.layouts[2],usedExtensionsWithVariablesData:[]});
        const demoWorld=demo.getRenderer().getSceneView3D();
        const hud=demo.getLayer('HUD'), startX=hud.getCameraX(),startY=hud.getCameraY();
        const [eyes,chase,security]=gdjs.projectData.layouts[2].sceneCameras;
        const director=gdjs.scene3d.director;
        const pixi=game.getRenderer().getPIXIRenderer();
        const originalRender=pixi.render;
        let renders=0;
        pixi.render=function(...args){renders++;return originalRender.apply(this,args);};
        let finished=0;
        for(let i=0;i<12;i++){
          demo.getObjects('Player')[0].setX(50+i*4);
          demo.renderAndStep(1000/60);
          if(renders!==i+1) return report('Unexpected render count '+renders);
          if(director.finished(demo,security.persistentUuid)) finished++;
          if(i===1&&(!director.transitioning(demo,security.persistentUuid)||director.activeName(demo)!=='Chase'))
            return report('Generated camera events did not begin a blend: '+director.activeName(demo));
          if(hud.getCameraX()!==startX||hud.getCameraY()!==startY||demo.getRenderer().getSceneView3D()!==demoWorld)
            return report('Blend affected HUD or changed world');
        }
        pixi.render=originalRender;
        const head=demo.getSceneCameraState(eyes.persistentUuid),tail=demo.getSceneCameraState(chase.persistentUuid);
        if(finished!==1||director.activeName(demo)!=='Security'||director.x(demo)!==450||
            Math.abs(head.y-tail.y-300)>0.01||Math.abs(tail.z-head.z-120)>0.01)
          return report('Generated tracking or completion failed '+[finished,director.activeName(demo),director.x(demo),head.y,tail.y,tail.z,head.z]);
        demo.unloadScene();

        for (let i=0; i<8; i++) {
          const next = new gdjs.RuntimeScene(game);
          next.loadFromScene({ sceneData:gdjs.projectData.layouts[0],usedExtensionsWithVariablesData:[] });
          const nextWorld = next.getRenderer().getSceneView3D();
          if (!nextWorld || nextWorld.groups.size !== 2) return report('Missing groups');
          if (!next.setActiveSceneCameraId(survey.persistentUuid) ||
              next.getLayer('Props').getCameraX() !== 130)
            return report('Another scene instance inherited runtime camera changes');
          next.unloadScene();
          if (next.getRenderer().getSceneView3D() || nextWorld.cameras.size)
            return report('Scene retained a view or camera after unload');
        }
        const renderer = game.getRenderer().getPIXIRenderer();
        const gl = renderer.gl;
        const loss = gl.getExtension('WEBGL_lose_context');
        if (!loss) return report('Cannot exercise WebGL restoration');
        const geometry = new PIXI3D.Geometry3D({
          positions: new Float32Array([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0]),
          normals: new Float32Array([0,0,1, 0,0,1, 0,0,1, 0,0,1]),
          uvs: new Float32Array([0,0, 1,0, 1,1, 0,1]),
          indices: new Uint16Array([0,1,2, 2,3,0]),
        });
        const probe = new PIXI3D.Mesh3D({
          geometry,
          material: new PIXI3D.FlatMaterial({ baseColor:0xffff00, doubleSided:true }),
        });
        const props = scene.getLayer('Props');
        probe.position.set(props.getCameraX(), props.getCameraY(), 0);
        probe.scale.set(100,100,1);
        props.getRenderer().add3DRendererObject(probe);
        function verifyFrame() {
          scene.render();
          const pixel = new Uint8Array(4);
          gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1,
            1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
          if (pixel[0] !== 255 || pixel[1] !== 255 || pixel[2] !== 0 || pixel[3] !== 255)
            throw new Error('Unexpected world pixel ' + pixel);
        }
        verifyFrame();
        gl.canvas.addEventListener('webglcontextlost', () => {
          setTimeout(() => loss.restoreContext(), 100);
        }, { once:true });
        gl.canvas.addEventListener('webglcontextrestored', () => {
          requestAnimationFrame(() => requestAnimationFrame(() => {
            if (gl.isContextLost() || read(scene) !== 2.5 ||
                scene.getRenderer().getSceneView3D() !== world) return report('World lost');
            verifyFrame();
            report('ready');
          }));
        }, { once:true });
        loss.loseContext();
      }));`
        )
    );
  } finally {
    options.delete();
    exporter.delete();
    adapter.delete();
    project.delete();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
