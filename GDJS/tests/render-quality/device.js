// Check the actual rendering context. A power preference can be ignored.
function studioDevice(gl) {
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const name = gl.getParameter(
    debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER
  );
  verifyStudioDevice(name);
  return name;
}

function verifyStudioDevice(name) {
  const expected = window.__karma__.config.hardwareGpu;
  if (!expected) return;
  console.log('Studio GPU', name);
  if (
    !name ||
    !name.toLowerCase().includes(expected.trim().toLowerCase()) ||
    /swiftshader|basic render driver|llvmpipe|software rasterizer/i.test(name)
  ) {
    throw new Error('Expected hardware GPU ' + expected + ', received ' + name);
  }
}
