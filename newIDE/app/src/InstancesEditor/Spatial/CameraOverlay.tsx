import * as React from 'react';
import { cameraList } from '../../SceneEditor/SceneCameraCommands';
import { type Point, type Vec } from './Camera';
import { directions, type SceneLens } from './SceneLens';
import type { Pose } from './GizmoMath';
import styles from './CameraOverlay.module.css';

export function cameraTransform({ pose }: SceneLens): Pose {
  const { right, up, forward } = directions(pose);
  const invert = ([x, y, z]: Vec): Vec => [-x, -y, -z];
  const position: Vec = [pose.x, pose.y, pose.z];
  // A camera looks along -Z with -Y up. Positive tilt looks towards -Y.
  return {
    position,
    center: position,
    pivot: position,
    rotation: [-pose.rotationX, pose.rotationY, pose.rotationZ],
    size: [1, 1, 1],
    basis: [right, invert(up), invert(forward)],
  };
}

export function adjustLens(lens: SceneLens, delta: number): SceneLens {
  return lens.orthographic
    ? {
        ...lens,
        extent: Math.max(
          0.01,
          Math.min(1e8, lens.extent * Math.exp(delta / 120))
        ),
      }
    : { ...lens, fov: Math.max(1, Math.min(179, lens.fov + delta / 4)) };
}

type Props = {
  layout: gdLayout;
  selected: string;
  editable: boolean;
  onPick: (id: string) => void;
  onLensDown: (event: React.PointerEvent<HTMLButtonElement>) => void;
  onLensStep: (delta: number) => void;
};

// React owns the controls and selection. The viewport projects them in the
// same draw pass as the frustum, without a React render on every camera move.
export default class CameraOverlay extends React.Component<Props> {
  private icons = new Map<string, HTMLButtonElement>();
  private lens = React.createRef<HTMLButtonElement>();
  project(id: string, point: Point | null, lens: SceneLens) {
    const icon = this.icons.get(id);
    if (!icon) return;
    icon.hidden = !point;
    if (point)
      icon.style.transform =
        'translate(' + point[0] + 'px,' + point[1] + 'px) translate(-50%,-50%)';
    const control = this.lens.current;
    if (!control || id !== this.props.selected) return;
    control.hidden = !point;
    if (point) {
      control.style.transform =
        'translate(' + (point[0] + 18) + 'px,' + (point[1] - 38) + 'px)';
      const value = lens.orthographic
        ? lens.extent.toFixed(1) + ' px'
        : lens.fov.toFixed(1) + '°';
      if (control.textContent !== value) control.textContent = value;
    }
  }
  render() {
    const { layout, selected, editable, onPick, onLensDown, onLensStep } =
      this.props;
    return (
      <>
        {cameraList(layout).map((camera) => {
          const id = camera.getPersistentUuid();
          return (
            <button
              type="button"
              key={id}
              className={styles.icon}
              data-scene-camera-id={id}
              aria-label={camera.getName()}
              aria-pressed={id === selected}
              ref={(node) => {
                if (node) this.icons.set(id, node);
                else this.icons.delete(id);
              }}
              onClick={() => onPick(id)}
            />
          );
        })}
        {editable && (
          <button
            type="button"
            className={styles.lens}
            ref={this.lens}
            data-camera-lens
            onPointerDown={onLensDown}
            onKeyDown={(event) => {
              if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                event.preventDefault();
                onLensStep(event.key === 'ArrowUp' ? 4 : -4);
              }
            }}
          />
        )}
      </>
    );
  }
}
