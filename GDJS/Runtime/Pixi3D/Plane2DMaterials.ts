import type {
  BaseMaterial3D,
  ShaderBit,
  ShaderBitTemplate,
  uvTransformBit,
} from '@pixi/3d';
import type { Texture } from 'pixi.js';

/**
 * Alpha threshold dividing the opaque Z=0 depth cutout pass (`a >= 0.99`)
 * from the semi-transparent/additive blend pass (`a < 0.99`).
 */
export const PLANE_2D_OPAQUE_ALPHA_CUTOFF = 0.99;

export interface Plane2DMaterialDeps {
  BaseMaterial3D: typeof BaseMaterial3D;
  uvTransformBit: typeof uvTransformBit;
}

export interface Plane2DMaterialOptions {
  baseColorTexture?: Texture;
  alphaCutoff?: number;
}

const decodePremulHelperBit: ShaderBit = {
  name: 'gdjsPlane2DDecodePremul',
  gpu: {
    header: `
fn decodePlane2DPremultiplied(premulRgb: vec3<f32>, outAlpha: f32) -> vec3<f32> {
  if (outAlpha > 0.001) {
    let coverRgb = min(premulRgb, vec3<f32>(outAlpha));
    let additiveRgb = max(premulRgb - vec3<f32>(outAlpha), vec3<f32>(0.0));
    return decodeColor(coverRgb / outAlpha) * outAlpha + decodeColor(additiveRgb);
  }
  return decodeColor(premulRgb);
}
`,
  },
  gl: {
    header: `
vec3 decodePlane2DPremultiplied(vec3 premulRgb, float outAlpha) {
  if (outAlpha > 0.001) {
    vec3 coverRgb = min(premulRgb, vec3(outAlpha));
    vec3 additiveRgb = max(premulRgb - vec3(outAlpha), vec3(0.0));
    return decodeColor(coverRgb / outAlpha) * outAlpha + decodeColor(additiveRgb);
  }
  return decodeColor(premulRgb);
}
`,
  },
};

const plane2DOpaqueBit: ShaderBit = {
  name: 'gdjsPlane2DOpaque',
  requires: [decodePremulHelperBit],
  textures: ['baseColor'],
  bindings: {
    material: {
      alphaCutoff: 'f32',
    },
  },
  gpu: {
    fragment: {
      material: `
  let baseTex = sampleBaseColor(input.vUV);
  let outAlpha = clamp(baseTex.a, 0.0, 1.0);
  if (outAlpha < material.alphaCutoff) {
    discard;
  }
  albedo = decodePlane2DPremultiplied(max(baseTex.rgb, vec3<f32>(0.0)), outAlpha);
  alpha = 1.0;
`,
      end: `
  finalColor = albedo;
`,
    },
  },
  gl: {
    fragment: {
      material: `
  vec4 baseTex = sampleBaseColor(vUV);
  float outAlpha = clamp(baseTex.a, 0.0, 1.0);
  if (outAlpha < material.alphaCutoff) {
    discard;
  }
  albedo = decodePlane2DPremultiplied(max(baseTex.rgb, vec3(0.0)), outAlpha);
  alpha = 1.0;
`,
      end: `
  finalColor = albedo;
`,
    },
  },
};

/**
 * Custom blend shader template matching `@pixi/3d`'s material templates except
 * writing premultiplied `finalColor` directly to `outputs.color.rgb` without
 * re-multiplying by `alpha` (preserving additive `a == 0, rgb > 0` glow and
 * exact Porter-Duff premultiplied over-blending under Pixi's `'normal'` blend).
 */
const plane2DBlendTemplate: ShaderBitTemplate = {
  bindGroups: [{ name: 'global', ubo: true }, 'camera', 'batch'],
  gpu: `
{{header}}
{{textureGetters}}
{{vertexHeader}}

@vertex
fn mainVertex(input: VertexInput,
  @builtin(instance_index) ii: u32,
  @builtin(vertex_index) vid: u32
) -> VertexOutput {
  var output: VertexOutput;

  var position: vec4<f32>;
  var normal = vec3<f32>(0.0, 0.0, 1.0);
  var tangent = vec3<f32>(0.0);
  var uv = vec2<f32>(0.0);

  let inst = uRenderableInstanceStorage[ii];
  let renderable = uRenderableStorage[inst.id];
  let vMaterialIndex = renderable.materialIndex;
  {{vertexStoreAccess}}

  let batchWorldMatrix = uRenderableStorage[0].transform;
  var modelMatrix = batchWorldMatrix * renderable.transform;

  {{vertexInput}}

  {{vertexBeforeTransform}}

  var worldPosition = modelMatrix * position;
  let modelMatrix3 = mat3x3<f32>(modelMatrix[0].xyz, modelMatrix[1].xyz, modelMatrix[2].xyz);

  let normalScale = 1.0 / vec3<f32>(
    dot(modelMatrix3[0], modelMatrix3[0]),
    dot(modelMatrix3[1], modelMatrix3[1]),
    dot(modelMatrix3[2], modelMatrix3[2])
  );
  var worldNormal = modelMatrix3 * (normal * normalScale);
  var clipPosition = camera.uViewProjectionMatrix * worldPosition;

  {{vertexAfterTransform}}

  {{vertexEnd}}

  output.position       = clipPosition;
  output.vPosition      = worldPosition.xyz;
  output.vNormal        = worldNormal;
  output.vUV            = uv;
  output.vMaterialIndex = renderable.materialIndex;

  return output;
}

@fragment
fn mainFragment(input: FragmentInput) -> FragmentOutput {
  {{fragmentDeclareOutputs}}
  var normal = normalize(input.vNormal);
  var albedo: vec3<f32> = vec3<f32>(1.0);
  var finalColor: vec3<f32>;
  var alpha: f32 = 1.0;

  let vMaterialIndex = input.vMaterialIndex;
  {{fragmentStoreAccess}}

  {{fragmentMaterial}}

  finalColor = albedo;

  {{fragmentLighting}}

  finalColor *= inputExposure(global.uExposure, global.uDisplayExposure);

  {{fragmentEnd}}

  outputs.color = vec4<f32>(finalColor, alpha);

  {{fragmentWriteOutputs}}
}
`,
  gl: {
    vertex: `#version 300 es

{{header}}
{{textureGetters}}

void main() {
  mat4 modelMatrix;

  vec4 position;
  vec3 normal = vec3(0.0, 0.0, 1.0);
  vec3 tangent = vec3(0.0);
  vec2 uv = vec2(0.0);

  {{input}}

  {{storeAccess}}

  {{beforeTransform}}

  vec4 worldPosition = modelMatrix * position;
  mat3 modelMatrix3 = mat3(modelMatrix);

  vec3 normalScale = 1.0 / vec3(
    dot(modelMatrix3[0], modelMatrix3[0]),
    dot(modelMatrix3[1], modelMatrix3[1]),
    dot(modelMatrix3[2], modelMatrix3[2])
  );
  vec3 worldNormal = modelMatrix3 * (normal * normalScale);
  gl_Position = uViewProjectionMatrix * worldPosition;

  {{afterTransform}}

  {{end}}

  vPosition = worldPosition.xyz;
  vNormal   = worldNormal;
  vUV       = uv;
}`,
    fragment: `#version 300 es

{{header}}

{{textureGetters}}

void main() {
  {{declareOutputs}}
  vec3 normal = normalize(vNormal);
  vec3 albedo = vec3(1.0);
  vec3 finalColor;
  float alpha = 1.0;

  {{storeAccess}}

  {{material}}

  finalColor = albedo;

  {{lighting}}

  finalColor *= inputExposure(uExposure, uDisplayExposure);

  {{end}}

  outputs.color = vec4(finalColor, alpha);

  {{writeOutputs}}
}`,
  },
};

const plane2DBlendBit: ShaderBit = {
  name: 'gdjsPlane2DBlend',
  requires: [decodePremulHelperBit],
  textures: ['baseColor'],
  bindings: {
    material: {
      alphaCutoff: 'f32',
    },
  },
  gpu: {
    fragment: {
      material: `
  let baseTex = sampleBaseColor(input.vUV);
  let outAlpha = clamp(baseTex.a, 0.0, 1.0);
  let premulRgb = max(baseTex.rgb, vec3<f32>(0.0));
  let maxRgb = max(premulRgb.r, max(premulRgb.g, premulRgb.b));
  if (outAlpha >= material.alphaCutoff || (outAlpha <= 0.0001 && maxRgb <= 0.0001)) {
    discard;
  }
  albedo = decodePlane2DPremultiplied(premulRgb, outAlpha);
  alpha = outAlpha;
`,
      end: `
  finalColor = albedo;
`,
    },
  },
  gl: {
    fragment: {
      material: `
  vec4 baseTex = sampleBaseColor(vUV);
  float outAlpha = clamp(baseTex.a, 0.0, 1.0);
  vec3 premulRgb = max(baseTex.rgb, vec3(0.0));
  float maxRgb = max(premulRgb.r, max(premulRgb.g, premulRgb.b));
  if (outAlpha >= material.alphaCutoff || (outAlpha <= 0.0001 && maxRgb <= 0.0001)) {
    discard;
  }
  albedo = decodePlane2DPremultiplied(premulRgb, outAlpha);
  alpha = outAlpha;
`,
      end: `
  finalColor = albedo;
`,
    },
  },
};

function configurePlane2DMaterial(material: BaseMaterial3D): BaseMaterial3D {
  material.colorSpace = 'display';
  material.lit = false;
  (material as { _skipsToneCurve?: boolean })._skipsToneCurve = true;
  // `_scene3DContainer` flips Y (`scale.y < 0`), inverting PlaneGeometry winding.
  // Keeping clockwiseFrontFace true preserves `(0, 0, +1)` front normals for N8AO.
  material.state.clockwiseFrontFace = true;
  return material;
}

/**
 * Create the `alphaMode: 'mask'` material for opaque 2D pixels (`a >= 0.99`)
 * rendered in `OpaqueRenderPass` with depth writes enabled at `Z=0`.
 */
export function createPlane2DOpaqueMaterial(
  pixi3D: Plane2DMaterialDeps,
  options: Plane2DMaterialOptions = {}
): BaseMaterial3D {
  const bits = [plane2DOpaqueBit, pixi3D.uvTransformBit];
  const material = new pixi3D.BaseMaterial3D({
    baseColorTexture: options.baseColorTexture,
    alphaMode: 'mask',
    alphaCutoff: options.alphaCutoff ?? PLANE_2D_OPAQUE_ALPHA_CUTOFF,
    fog: false,
    doubleSided: true,
    descriptor: {
      bitsGpu: bits,
      bitsGl: bits,
    },
  });
  return configurePlane2DMaterial(material);
}

/**
 * Create the `alphaMode: 'blend'` material for semi-transparent and additive 2D
 * pixels (`a < 0.99`) rendered in `TransparentRenderPass` over the 3D scene.
 */
export function createPlane2DBlendMaterial(
  pixi3D: Plane2DMaterialDeps,
  options: Plane2DMaterialOptions = {}
): BaseMaterial3D {
  const bits = [plane2DBlendBit, pixi3D.uvTransformBit];
  const material = new pixi3D.BaseMaterial3D({
    baseColorTexture: options.baseColorTexture,
    alphaMode: 'blend',
    alphaCutoff: options.alphaCutoff ?? PLANE_2D_OPAQUE_ALPHA_CUTOFF,
    fog: false,
    doubleSided: true,
    descriptor: {
      bitsGpu: bits,
      bitsGl: bits,
      template: plane2DBlendTemplate,
    },
  });
  return configurePlane2DMaterial(material);
}
