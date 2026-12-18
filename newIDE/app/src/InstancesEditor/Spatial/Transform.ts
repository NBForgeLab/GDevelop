import * as PIXI3D from '@pixi/3d';
import { applyGesture, type Gesture } from './GizmoMath';
import { Vector3 } from '@pixi/3d';
import type InstancesRenderer from '../InstancesRenderer';
import type { InstancesEditorSettings } from '../InstancesEditorSettings';
import Rendered3DInstance from '../../ObjectsRendering/Renderers/Rendered3DInstance';
import {
  add,
  axes,
  gridOrigin,
  gridStep,
  snap,
  type Vec,
  type Box,
} from './Camera';

export type Tool = 'Move' | 'Rotate' | 'Scale';
export function boxFor(
  renderer: InstancesRenderer,
  instance: gdInitialInstance
): (Box & { pivot: Vec }) | null {
  const layer = renderer.layersRenderers[instance.getLayer()];
  if (!layer?.getView3D() || !layer.layer.getVisibility()) return null;
  const rendered = layer.getRendererOfInstance(instance);
  if (!(rendered instanceof Rendered3DInstance)) return null;
  const node = rendered.get3DObject();
  if (!node) return null;
  const half: Vec = [
    rendered.getWidth() / 2,
    rendered.getHeight() / 2,
    rendered.getDepth() / 2,
  ];
  // The scene node sits at the rotation pivot. A model may place this
  // anywhere in its bounds and mirror individual axes around that point.
  const { x, y, z } = node.position;
  let center: Vec = [x, y, z];
  const pivot = [
    rendered.getCenterX(),
    rendered.getCenterY(),
    rendered.getCenterZ(),
  ];
  const scale = [node.scale.x, node.scale.y, node.scale.z];
  const basis = axes.map(([x, y, z]): Vec => {
    const v = new Vector3(x, y, z).applyQuaternion(node.quaternion);
    return [v.x, v.y, v.z];
  });
  basis.forEach((axis, j) => {
    center = add(center, axis, (half[j] - pivot[j]) * Math.sign(scale[j]));
  });
  return { center, half, basis, pivot: [x, y, z] };
}

// A render-only snapshot. Share immutable geometry, never materials, scripts or physics.
function createDragGhost(source: PIXI3D.Container3D) {
  const material = new PIXI3D.FlatMaterial({
    baseColor: 0x46bfff,
    alpha: 0.25,
    alphaMode: 'blend',
    doubleSided: true,
  });
  // Bias coplanar faces behind the solid object during translations.
  material.state.polygonOffset = 2;
  const copy = (node: PIXI3D.Container3D): PIXI3D.Container3D => {
    const clone =
      node instanceof PIXI3D.Mesh3D && node.geometry
        ? new PIXI3D.Mesh3D({
            geometry: node.geometry,
            material,
            castShadow: false,
            receiveShadow: false,
          })
        : new PIXI3D.Container3D();
    clone.position.copyFrom(node.position);
    clone.scale.copyFrom(node.scale);
    clone.quaternion = node.quaternion;
    clone.origin.copyFrom(node.origin);
    for (const child of node.children)
      if (child.visible) clone.addChild(copy(child));
    return clone;
  };
  const root = copy(source);
  source.parent?.addChild(root);
  return () => {
    if (!root.destroyed)
      root.destroy({ children: true, geometry: false, material: false });
    material.destroy();
  };
}

export function capture(renderer: InstancesRenderer, i: gdInitialInstance) {
  const position: Vec = [i.getX(), i.getY(), i.getZ()];
  const rotation: Vec = [i.getRotationX(), i.getRotationY(), i.getAngle()];
  const size = renderer.instanceMeasurer.getUnrotatedInstanceSize(i);
  const custom = [i.hasCustomSize(), i.hasCustomDepth()];
  const raw = [i.getCustomWidth(), i.getCustomHeight(), i.getCustomDepth()];
  const { center, pivot, basis } = boxFor(renderer, i)!;
  const rendered =
    renderer.layersRenderers[i.getLayer()].getRendererOfInstance(i);
  const node =
    rendered instanceof Rendered3DInstance ? rendered.get3DObject() : null;
  const clearGhost = node ? createDragGhost(node) : undefined;
  return {
    i,
    position,
    rotation,
    size,
    custom,
    raw,
    center,
    pivot,
    basis,
    clearGhost,
  };
}
export type Snapshot = ReturnType<typeof capture>;

export function quantized(
  gesture: Gesture,
  s: Pick<Snapshot, 'position'>,
  settings: InstancesEditorSettings,
  local: boolean
): Gesture {
  const { tool, amount } = gesture;
  return {
    ...gesture,
    amount: amount.map((v, i) => {
      if (!v) return 0;
      if (tool === 'Rotate') return snap(v, settings.rotationSnapDegrees ?? 45);
      if (tool === 'Scale')
        return snap(1 + v, (settings.scaleSnapPercent || 0) / 100) - 1;
      const base = local ? 0 : s.position[i];
      return (
        snap(
          base + v,
          gridStep(settings)[i],
          local ? 0 : gridOrigin(settings)[i]
        ) - base
      );
    }) as Vec,
  };
}
export function transform(
  s: Snapshot,
  gesture: Gesture,
  basis: Vec[],
  pivot: Vec
) {
  const { i } = s;
  const { position, rotation, size } = applyGesture(s, gesture, basis, pivot);
  i.setX(position[0]);
  i.setY(position[1]);
  i.setZ(position[2]);
  if (gesture.tool === 'Rotate') {
    i.setRotationX(rotation[0]);
    i.setRotationY(rotation[1]);
    i.setAngle(rotation[2]);
  }
  if (gesture.tool === 'Scale') {
    if (gesture.axis === 2 || gesture.axis === 3) {
      i.setHasCustomDepth(true);
      i.setCustomDepth(size[2]);
    }
    if (gesture.axis !== 2) {
      i.setHasCustomSize(true);
      i.setCustomWidth(size[0]);
      i.setCustomHeight(size[1]);
    }
  }
}
export function restore(s: Snapshot) {
  const { i, position, rotation, custom, raw } = s;
  i.setX(position[0]);
  i.setY(position[1]);
  i.setZ(position[2]);
  i.setRotationX(rotation[0]);
  i.setRotationY(rotation[1]);
  i.setAngle(rotation[2]);
  i.setCustomWidth(raw[0]);
  i.setCustomHeight(raw[1]);
  i.setCustomDepth(raw[2]);
  i.setHasCustomSize(custom[0]);
  i.setHasCustomDepth(custom[1]);
}
