import {
  captureSceneCameras,
  restoreSceneCameras,
  type SceneCameraChange,
} from './SceneCameraHistory';

export type CameraPose = {
  x: number;
  y: number;
  z: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
};

export const cameraList = (scene: gdLayout) =>
  Array.from({ length: scene.getSceneCamerasCount() }, (_, i) =>
    scene.getSceneCameraAt(i)
  );

export const nextCameraName = (scene: gdLayout, stem: string) => {
  const names = new Set(cameraList(scene).map((camera) => camera.getName()));
  let name = stem;
  for (let i = 2; names.has(name); ++i) name = stem + ' ' + i;
  return name;
};

export const addCamera = (
  project: gdProject,
  scene: gdLayout,
  name: string,
  pose?: CameraPose
): string => {
  const trimmed = name.trim();
  if (!trimmed || cameraList(scene).some((c) => c.getName() === trimmed))
    return '';
  const w = project.getGameResolutionWidth();
  const h = project.getGameResolutionHeight();
  if (w <= 0 || h <= 0) return '';
  const camera = scene.addSceneCamera(trimmed);
  const id = camera.getPersistentUuid();
  const { x, y, z, rotationX, rotationY, rotationZ } = pose || {
    x: w / 2,
    y: h / 2,
    z: h / (2 * Math.tan((camera.getFieldOfView() * Math.PI) / 360)),
    rotationX: 0,
    rotationY: 0,
    rotationZ: 0,
  };
  if (
    !camera.setPose(x, y, z, rotationX, rotationY, rotationZ) ||
    !camera.setOptics(1, h)
  ) {
    scene.removeSceneCamera(id);
    return '';
  }
  return id;
};

// Parameter 0 is the current scene. Only rewrite camera operands, never
// arbitrary strings containing an ID or runtime expressions.
const cameraInstructions = new Set(
  [
    'CutCamera',
    'BlendCamera',
    'SetCameraPosition',
    'SetCameraRotation',
    'SetCameraFov',
    'SetCameraZoom',
    'SetCameraProjection',
    'AimCamera',
    'AimCameraAtObject',
    'FollowCamera',
    'AttachCamera',
    'StopCameraTracking',
    'DetachCamera',
    'ResetCamera',
    'CameraActive',
    'CameraTransitioning',
    'CameraFinished',
    'InsideCameraFrustum',
  ].map((name) => 'Scene3D::' + name)
);

type Reference = {
  source: string;
  path: string;
  instruction: gdInstruction;
  quoted: boolean;
};

export const findCameraReferences = (
  project: gdProject,
  scene: gdLayout,
  id: string
) => {
  const refs: Reference[] = [];
  const quotedId = JSON.stringify(id);
  const visitList = (
    list: gdInstructionsList,
    source: string,
    prefix: string
  ) => {
    if (!list?.ptr) return;
    for (let i = 0; i < list.size(); i++) {
      const instruction = list.get(i);
      const path = prefix + '/' + i;
      if (
        cameraInstructions.has(instruction.getType()) &&
        instruction.getParametersCount() > 1
      ) {
        const value = instruction.getParameter(1).getPlainString();
        if (value === id || value === quotedId)
          refs.push({ source, path, instruction, quoted: value === quotedId });
      }
      visitList(instruction.getSubInstructions(), source, path);
    }
  };
  const visit = (events: gdEventsList, source: string, prefix: string) => {
    for (let i = 0; i < events.getEventsCount(); i++) {
      const event = events.getEventAt(i);
      const path = prefix + '/' + i;
      for (const label of ['actions', 'conditions', 'whileConditions'])
        visitList(event.getInstructionList(label), source, path + '/' + label);
      if (event.hasSubEvents()) visit(event.getSubEvents(), source, path);
    }
  };
  visit(scene.getEvents(), scene.getName(), 'scene');
  for (let i = 0; i < project.getExternalEventsCount(); i++) {
    const external = project.getExternalEventsAt(i);
    if (external.getAssociatedLayout() === scene.getName())
      visit(
        external.getEvents(),
        external.getName(),
        JSON.stringify(external.getName())
      );
  }
  return refs;
};

const replace = (refs: Reference[], id: string) => {
  for (const { instruction, quoted } of refs)
    instruction.setParameter(1, quoted ? JSON.stringify(id) : id);
};

export const deleteCamera = (
  project: gdProject,
  scene: gdLayout,
  id: string,
  replacement: string,
  onChanged: (change: SceneCameraChange) => void
) => {
  if (
    scene.getSceneCamerasCount() < 2 ||
    !scene.findSceneCamera(id)?.ptr ||
    replacement === id ||
    !scene.findSceneCamera(replacement)?.ptr
  )
    return false;
  const before = captureSceneCameras(scene);
  const refs = findCameraReferences(project, scene, id);
  if (!scene.removeSceneCamera(id)) return false;
  if (before.activeSceneCameraId === id)
    scene.setActiveSceneCameraId(replacement);
  replace(refs, replacement);
  onChanged({
    kind: 'cameras',
    before,
    after: captureSceneCameras(scene),
    replacements: { from: id, to: replacement, paths: refs.map((r) => r.path) },
  });
  return true;
};

export const restoreCameraChange = (
  project: gdProject,
  scene: gdLayout,
  change: SceneCameraChange,
  direction: 'undo' | 'redo'
) => {
  const undo = direction === 'undo';
  const edits = change.replacements;
  const paths = new Set(edits?.paths);
  // Never retain WASM pointers across event edits or history restores.
  const refs =
    edits && paths.size
      ? findCameraReferences(
          project,
          scene,
          undo ? edits.to : edits.from
        ).filter((r) => paths.has(r.path))
      : [];
  if (refs.length !== paths.size) return false;
  restoreSceneCameras(scene, undo ? change.before : change.after);
  if (edits) replace(refs, undo ? edits.from : edits.to);
  return true;
};
