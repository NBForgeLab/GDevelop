# 3D raycasting

Use a condition in the **3D raycasting** group to pick the nearest visible
instance in an object or group. Conditions test the mesh triangles using the
scene's Pixi3D transforms. A physics behavior is optional. The geometry can
differ from the physics shape or the visible part of a transparent texture.

## Picking

Only instances picked by earlier conditions are tested. Hidden instances,
hidden layers and invisible mesh branches are skipped. If two hits are at
the same distance, the first one in the selection wins.

Invert a condition to check that a ray hits nothing. For example, cast a
segment between two characters against a group of walls and invert it to
test for a clear line of sight. A miss leaves the selection unchanged.
The 2D raycast's special rule of picking the farthest hit does not apply.

## Ray origins and directions

- **Between two points** tests a segment, including its end.
- **Position and angles** uses degrees. At zero elevation, 0° points along
  +X and 90° along +Y. A positive elevation points toward +Z.
- **Camera center** uses the middle of the game view.
- **Point on the screen** takes ratios from the top left. Use 0.5, 0.5 for
  the center.
- **Cursor or touch** takes the current pointer in game coordinates.

All 3D layers share the active scene camera. Screen ratios use the scene's
current viewport, including while a resolution change is pending. The two
world-space conditions can run without a camera.

## Results

Distances and positions use scene units. Read the most recent successful hit with
`Raycast3D::Distance()`, `Raycast3D::IntersectionX()` and
`Raycast3D::NormalX()`. The point and normal also have Y and Z components.
The unit normal faces the incoming ray. A miss leaves the previous hit
unchanged. Each scene starts with zero values.

## Animated models

Triangle tests apply the current Pixi3D morph weights and skeletal pose.
Normals come from the deformed triangle faces. Custom vertex shaders and
texture transparency can still change the visible surface. For frequent
casts against dense animated models, narrow the selection first. Each ray
must evaluate the vertices of the selected deformed meshes.

Open [Range](../../GDJS/tests/games/raycast3d/Range.json) and move the
pointer over the orange boxes. Its center target has a top surface at Z = 100.
