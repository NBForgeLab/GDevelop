const projectHandleToViewport = async (
  page,
  frame,
  localOffset,
  target = 'object'
) => {
  const iframeBox = await page
    .locator('iframe[title="Game Preview"]')
    .first()
    .boundingBox();
  if (!iframeBox) throw new Error('Expected Game Preview iframe boundingBox.');

  const clientPoint = await frame.evaluate(
    ({ offset, target }) => {
      const editor = window.__testInGameEditor;
      const gizmo =
        target === 'camera'
          ? editor._cameraHelpers.gizmo
          : editor._selectionControls3D.transformGizmo;
      gizmo.syncTransform();
      const helper = gizmo.getHelper();
      const PIXI3D = window.PIXI3D;
      const worldPoint = new PIXI3D.Vector3(offset[0], offset[1], offset[2])
        .applyQuaternion(helper.quaternion)
        .multiplyScalar(helper.scale.x)
        .add(helper.position);

      const camera3D = editor
        .getCurrentScene()
        .getLayer('')
        .getRenderer()
        .getCamera3D();
      const mat = new PIXI3D.Matrix4().compose(
        camera3D.position,
        camera3D.quaternion,
        camera3D.scale
      );
      const m = mat.elements;
      const delta = new PIXI3D.Vector3()
        .copyFrom(worldPoint)
        .subtract(camera3D.position);
      const xCam = delta.x * m[0] + delta.y * m[1] + delta.z * m[2];
      const yCam = delta.x * m[4] + delta.y * m[5] + delta.z * m[6];
      const zForward = -(delta.x * m[8] + delta.y * m[9] + delta.z * m[10]);

      const canvas = editor.getRuntimeGame().getRenderer().getCanvas();
      const rect = canvas.getBoundingClientRect();
      const aspect = rect.width / rect.height;
      const zoom = camera3D.zoom || 1;
      let nx, ny;
      if (camera3D.mode === 'orthographic') {
        const halfW = camera3D.orthographicSize / zoom;
        const halfH = halfW / aspect;
        nx = xCam / halfW;
        ny = yCam / halfH;
      } else {
        const tanHalfY =
          Math.tan(((camera3D.fov * Math.PI) / 180) * 0.5) / zoom;
        const tanHalfX = tanHalfY * aspect;
        nx = xCam / zForward / tanHalfX;
        ny = yCam / zForward / tanHalfY;
      }

      return {
        x: rect.left + (nx + 1) * 0.5 * rect.width,
        y: rect.top + (1 - ny) * 0.5 * rect.height,
      };
    },
    { offset: localOffset, target }
  );

  return {
    x: iframeBox.x + clientPoint.x,
    y: iframeBox.y + clientPoint.y,
  };
};

module.exports = { projectHandleToViewport };
