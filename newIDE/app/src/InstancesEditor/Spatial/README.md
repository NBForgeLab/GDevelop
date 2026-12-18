# Scene views

The 2D and 3D buttons use the same initial instances, selection, undo history and
Pixi renderer. Opening a 3D scene or switching views requires no preview export,
debugger connection or game loop. Models and textures load through the editor's
resource loader. Use Game to see the result of events and runtime effects.

## Editing in 3D

- Drag an object from the objects panel to place it on the active grid plane.
  The grid supports XY, XZ and YZ with independent step sizes and offsets.
- Click to select, Shift-click to extend the selection and double-click to focus.
  Use F to frame all selected instances. The camera fits the rotated bounds
  with a 15% margin on each side of the available editing area.
- Drag an arrow to move, a ring to rotate, or an end cube to scale one axis.
  Drag the center cube up and right to enlarge all dimensions together, or
  down and left to shrink them. Red, green and blue correspond to X, Y and Z.
  Move and Scale hide axes viewed nearly end-on. Orbit to reveal them.
  Drag a colored square to move within its plane. The square color identifies
  the axis that stays fixed. Hold Shift during a drag for one tenth speed.
  During a drag, the active handle turns yellow. Move and Scale dim the
  remaining handles. Rotate hides the other rings until the drag ends.
  A blue ghost and dashed outline mark the starting pose until release or
  cancellation. Rotation fills the swept sector of the ring. The readout shows
  scene units, signed degrees or scale as a percentage. Ctrl temporarily
  inverts snapping. Escape cancels a drag. Releasing the pointer commits one
  edit to scene history.
- Alt-drag to orbit, Shift-drag or middle-drag to pan, right-drag to look
  around and use the wheel to zoom. With the viewport focused, WASD moves the
  camera, Q/E moves vertically and left Shift increases speed.
- Select a camera icon to move or rotate it. Drag the lens value vertically
  or use its arrow keys to adjust the field of view or orthographic extent.
  Escape cancels the preview. Locked cameras remain selectable for inspection.
- In scene properties, open **3D cameras**. Look through previews the lens.
  Pilot lets you move the camera and apply or cancel the new pose. Align to
  view copies the editor pose. These commands leave the starting camera
  selection unchanged.

## Shared gizmo settings

Open the sliders icon next to Focus in either toolbar. The size slider (60 to
160%) changes the handle size without changing scale sensitivity. The grips
and rings keep their screen size as you zoom. They appear smaller relative to
the object up close and larger at a distance. The camera angle foreshortens
axes that point toward the viewer.
The same settings persist across views on this device.

Global uses scene axes. Local follows the active object's rotation. Scaling
always uses local dimensions because instance transforms cannot represent
shear. Center rotates and scales around the selection center. Pivot uses each
instance's rotation point, with the handle on the active instance.

## Testing in Game

Use the controller icon to start Game. The square pauses simulation and becomes
a play button to resume. Step advances the simulation by one 60 Hz tick. The
speed selector changes scene time. Restart starts the scene again. Close (X)
ends the session and returns to the scene.

While paused, click an instance or choose one in Properties. For 3D objects,
use Move, Rotate and Scale in the Game toolbar to drag the same handles as in
the 3D editor. Focus frames the selected object without moving the scene
editor camera. Pause preserves the current game view. For a top-down scene,
open **Gizmo settings** and choose **Inspect at an angle** to frame the
selection from an oblique angle. Escape cancels a drag. Drag away from the handles to look around
with the free camera. The panel edits
that object's runtime transform using the editor's compact fields. The check
mark applies only the fields you changed to the matching unlocked initial
instance as one undoable edit. The undo arrow reverts those fields in the
preview. Matching uses the scene, object name and persistent UUID. Instances
created by events are runtime-only. Closing or restarting discards unapplied
edits. Camera inspection resets on stepping or resuming.

Switching to a scene or events tab pauses the session. With Live sync enabled,
the editor batches project changes and sends updated project data and event
code to the preview's hot reloader. This includes adding and deleting objects
and their instances. Returning to Game keeps the current document and pause
state. Later edits queue behind any update being applied. Enabling Live sync
again sends any edits made while it was off. Runtime events and physics can
still change transforms after simulation resumes.
