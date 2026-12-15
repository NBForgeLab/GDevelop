# Scene environments, typed layers and a single Pixi 3D view

Implementation plan · 13 December 2026 · GDevelop / GDJS

## Product decisions

1. Ask for **2D** or **3D** on every new blank scene, including the first scene of a new project. The choice creates exactly one base layer of that type. It never restricts the types of subsequent layers. Add a 2D HUD in a 3D scene only on request. Duplicate and import preserve explicit types.
2. A layer has exactly one dimension. Remove the empty mixed default, the explicit mixed option, the projection plane and its settings. The 3D authoring viewport shows 3D game content and editor tools. Game sprites, their selection boxes and their picking targets belong to the 2D editor. Preview and export composite separate layers, including a 2D HUD over the world.
3. Clicking empty canvas edits the actual scene environment. Selecting a layer edits membership, visibility and layer-specific properties. The editor never stores scene settings on a designated layer. Deleting or renaming a layer cannot change ownership of the environment.
4. Each scene renderer owns exactly one View3D while the scene contains 3D layers. A pure 2D scene owns zero. All 3D layers share one world, active camera, depth buffer, shadow settings and post-processing chain. Switching cameras reuses the view.
5. Reserve the minimap for a future standalone GDevelop extension. The extension provides a 2D object, actions, conditions, expressions and a tracking behavior. It maps world positions to 2D markers on a HUD layer using game data. Its implementation belongs to a separate project milestone.

## Rendering contract

| Owner | Owns | Lifetime |
| --- | --- | --- |
| Project | Optional named environment definitions, asset references | Project |
| Scene | Environment definition or profile reference, world, lights, cameras, active camera ID, ordered composition | Scene instance |
| World | Visible 3D groups, transforms, lights, shadow casters and receivers | Scene's 3D world |
| Camera | Stable ID, transform, projection, clipping and field of view | Scene camera, independent of activation |
| View | Active camera binding, viewport, environment binding, shadow map quality and filtering, post-processing passes | One per scene renderer with 3D layers |
| 3D layer | Membership, visibility, locking and object group transform | Independent of the view resources |
| 2D layer | Pixi container, camera transform, 2D filters, optional lighting | Independent composition entry |
| Light | Position or direction, color, intensity, shadow casting and supported per-light shadow parameters | World |

Keep data definitions serializable and independent of Pixi instances. The editor preview and GDJS compile the same description into native View3D properties, containers, lights and ordered passes. Keep the render graph out of the editor's undo state. Retain existing scene units and axis conventions. Allocate the view with the first 3D layer. Keep it when individual groups are hidden or reordered. Release it when the last 3D layer is removed or the scene renderer is disposed. Preserve authored environment data across undo and redo.

### Camera lifecycle and future extensions

* Persist an ordered camera collection and an active ID at scene scope. Start each 3D world with one default camera. Give each scene instance its own live camera state. Camera identity survives renaming, layer reordering and switching. Resolve references within their owning scene when duplicating.
* Bind one active Camera3D through the native view.camera setter. Validate membership and parentage before changing the binding. Preserve inactive transforms and projection settings. Route camera controls, frustum culling, projection, picking and shadow fitting through the same active camera for each frame.
* Recompute viewport-dependent projection on activation and resize. Removing the active camera selects a valid fallback before disposal. Protect the final camera while 3D layers exist. Restore selection on undo and reload. Keep editor navigation independent of saved gameplay cameras.
* Future first-person, third-person, cinematic and security cameras use this binding. Smooth transitions may use an interpolated pose on one camera. Concurrent live images or a live crossfade require separately budgeted render targets and a future output feature. The 2D minimap uses world positions.
* Test switching A → B → A across perspective and orthographic cameras, invalid references, deletion, resize, scene duplication and disposal. Assert correct picking, shadow placement, restored camera settings, stable view and pass identity, and zero extra world draws from inactive cameras.

### Rules for depth, ordering and visibility

* Represent the main 3D view as one entry in the ordered canvas stack, expandable into its 3D layers. Geometry depth determines occlusion within that entry. A tree reorder cannot put a distant wall in front of a nearby character. Preserve the native transparent-material ordering policy.
* Allow 2D backgrounds before the world and 2D overlays after it. A drag between two children of the same 3D view must show valid insertion slots outside that group. A 2D image intended to intersect world geometry needs a future native 3D sprite or decal.
* Expose the camera and environment in scene properties. The layer inspector manages group visibility, locking and membership. Keep view allocation internal to the renderer.
* Resolve picking in reverse composition order, then by the closest visible hit within a world. Filter by layer visibility, lock and editor mode. Hide game 2D content in the 3D editor while preserving editor gizmos, icons and controls. A 2D overlay can receive input in a running game.

## Implementation sequence

Complete each gate before enabling the next dependent change. Land the model, runtime, authoring and fixtures as one coordinated cutover. Do not ship a temporary scene panel bound to the base layer.

### 1. Define the data model and capture reference cases

* Specify a closed layer kind in Core/GDCore/Project/Layer.h and Layer.cpp, the JS bindings, GDJS project data, editor scripting schema and export. Set the kind at creation. Reject unsupported values with the scene and layer name at load, import and script boundaries. Avoid silent conversion of ambiguous data. Audit bundled examples, templates and generated fixtures before changing the default.
* Add stable identifiers for world groups and environment entries. Persist scene ownership and composition separately from layer names and ordering. Define copy, duplicate, undo, rename, deletion and asset dependency traversal. Instantiate the default environment once on creation of a 3D world, including the first 3D layer added to a 2D scene.
* Collect isolated reference renders for a 2D-only scene, a 3D-only scene and a world with separate background and HUD. Record renderer, buffer dimensions, DPR, antialiasing, camera, lighting and pass settings. Keep previous evidence for comparison.
* Gate with round trips across Core, libGD, editor, preview and exported JSON. Verify cancel creates no scene, editing an empty 2D scene allocates no View3D and a new 3D scene contains no HUD.

### 2. Establish one render owner and remove mixed rendering

* Put view creation, camera updates, effect compilation, invalidation and destruction under the scene renderer. Have layer renderers attach a 3D group or a 2D container according to kind. Only the view owner schedules rendering. Keep distinct 2D lighting, masks, custom-object textures and UI composition.
* Remove the mixed enum and parser path, projected plane geometry, blend and opaque plane materials, plane-only render textures, bounds projection and tilt clamps. Remove their public fields, actions, hot reload handling, generated types and bundle exports. Rebuild the JS bindings and runtime bundles from source.
* Review GDJS RuntimeLayer, RuntimeInstanceContainer, layer-pixi-renderer, runtimescene-pixi-renderer, Pixi3D/Plane2DMaterials, global-pixi-3d and build-pixi-bundles. Replace plane culling with native 3D frustum culling and independent 2D camera bounds. Preserve the actual camera near and far clip planes.
* Enforce dimension compatibility on creation, paste, drag, move, object replacement, runtime layer change, custom objects and scripted insertions. Reject a mismatched move before detaching the object. Offer a compatible target or an explicit create-layer action. Keep a populated layer's type fixed until its contents are moved.
* Gate with a moving object on one 3D layer crossing geometry and receiving a shadow from another. Compare against both objects on one layer. Verify one active view and one logical post-processing chain in both cases. Verify split layers add no projection texture or additional shadow pass per group.

### 3. Author scenes and layers through the same model

* Route the first blank scene, Project Manager add commands, keyboard shortcuts, folders and editor scripting through one scene factory. Show two clearly labelled choices alongside the scene name. Programmatic creation passes an explicit kind. Undo the whole operation in one step. Adding a layer offers only 2D and 3D with automatic membership in the scene world for 3D layers.
* Update LayerEditorDialog, CompactLayerPropertiesSchema, object creation, EditorFunctions and its API declarations. Remove both mixed options and plane distance controls. Omit 3D environment controls until the scene contains a 3D world.
* Remove forced mixed types from InGameEditor, including temporary editor layers. Remove projection from InstancesRenderer, LayerRenderer and ViewPosition. Use a separate editor overlay for interaction tools. Ensure hidden 2D content cannot be selected, dragged, highlighted or used for automatic framing in 3D mode. Route editor updates and hot reload through the typed model.
* Gate with create, cancel, duplicate, reopen, switch editor mode, drag, paste, undo, redo and preview. Include a 3D scene with a 2D HUD, a 2D scene with a later 3D world, and a pure 2D project. Confirm the HUD appears in gameplay and is absent in the 3D authoring viewport.

### 4. Compile and edit scene environments

* Create a scene environment inspector in CompactScenePropertiesEditor. Reuse property metadata, localization, resource selectors and undo infrastructure. Show lighting, background and fog, shadow settings, tone mapping and post-processing as collapsible groups. Keep 2D effects in the 2D layer inspector. Selecting a 3D group links back to the scene environment.
* Use one authoritative slot for each exclusive setting. A view owns shadow quality and filtering. A directional light owns casting, cascades, coverage, bias and distance where supported. Permit multiple actual lights. Resolve a single fog mode and a single exposure. Expose a single coherent control for each value. Validate combinations such as scene normals and WebGL MSAA before activation.
* Keep sky background and environment lighting independent. Maintain HDR, tone curve and display-space pass boundaries. Allow ordering only where the underlying passes support it. Make UI labels explain scope and units. Do not rebuild the full graph for changes to mutable uniforms.
* Gate with scene and preview parity, two suns, changing light order, disabled fog, empty sky, material transparency, color charts and a 2D HUD unaffected by scene grading. Deleting the original base layer must preserve all scene-owned settings.

### 5. Events, persistence and reuse

* Expose typed scene actions, enabled conditions and expressions for authored and effective values. Light controls target a named light. Camera actions target the scene’s active camera. Preserve independent 2D layer actions. Explain shared scope in the Event Sheet. Validate literal choices and support expressions.
* Apply coupled construction changes once at the frame boundary. Preserve the previous working state on failure. Repeated identical writes must allocate nothing and trigger no graph rebuild. Keep user quality selection explicit. No automatic vendor-based quality changes.
* Use existing Storage and Event Sheet features for player preferences. Test variable synchronization opt-out, host/client isolation, save-state restoration and scene changes. Document whether each setting belongs to game state or local presentation.
* Add optional named project environments after scene-local ownership is proven. Offer linked reuse or an independent copy. Display affected scenes before changing a shared definition. Runtime event edits affect an instance. Defer regional blending, native sprites and decals to independent proposals.

### 6. Qualification and release

* Replace obsolete plane-specific tests with assertions for typed membership, independent composition, depth across groups, transparent edges, camera transforms, picking and disposal. Retain independent assertions previously embedded in mixed fixtures. Check for stale generated bundles and API references. Run TypeScript, editor Jest, GDJS browser tests, Core serialization tests and exported-game smoke tests.
* Compare a single world with 1, 4 and 16 organizational groups with identical content. Assert that the view count stays at one through layer edits, camera switches and the addition of a 2D HUD. Validate zero active views after removal of the final 3D layer and exactly one after undo. Count active views, shadow maps, passes, target allocations and draw calls. Separate CPU scene work, GPU timing and presentation. Measure warmed median, p95, p99 and repeated unload cycles. Compare the GTX 1650 and Vega 10 independently at 720p and 1080p, then test DPR changes, mobile and device restoration. Verify the actual adapter and sample count.
* Require the same scene resolution, lighting, shadow settings, antialiasing and pass quality for timing comparisons. Investigate any repeatable regression outside noise. Review moving camera footage and stills for edge shimmer, clipping, exposure changes, frame flashes and HUD readability. Never accept a speedup obtained by silently lowering quality.
* Retain a tested rollback commit before the coordinated cutover. Report untested surfaces and unsupported combinations. A release needs a passing exported project and a successful edit/save/reopen cycle.

## References

* [Pixi View3D](https://3d.pixijs.download/release/docs/scene.View3D.html)
* [Godot WorldEnvironment](https://docs.godotengine.org/en/stable/classes/class_worldenvironment.html)
* [Unity URP Volume](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/volume-component-reference.html)
* [Unreal Engine post-processing](https://dev.epicgames.com/documentation/unreal-engine/post-process-effects-in-unreal-engine)
