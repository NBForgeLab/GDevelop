/**
 * Common tests for gdjs game engine.
 * See README.md for more information.
 */


describe('gdjs.Layer', () => {
	const runtimeGame = gdjs.getPixiRuntimeGame();
	const runtimeScene = new gdjs.RuntimeScene(runtimeGame);

	it('can convert coordinates', () => {
		const layer = new gdjs.Layer({name: 'My layer', visibility: true, effects:[]}, runtimeScene)
		layer.setCameraX(100, 0);
		layer.setCameraY(200, 0);
		layer.setCameraRotation(90, 0);

		expect(layer.convertCoords(350, 450, 0)[0]).to.be.within(-50.001, -49.99999);
		expect(layer.convertCoords(350, 450, 0)[1]).to.be.within(149.9999, 150.001);
	});
	it('can convert inverse coordinates', () => {
		const layer = new gdjs.Layer({name: 'My layer', visibility: true, effects:[]}, runtimeScene)
		layer.setCameraX(100, 0);
		layer.setCameraY(200, 0);
		layer.setCameraRotation(90, 0);

		expect(layer.convertInverseCoords(350, 450, 0)[0]).to.be.within(649.999, 650.001);
		expect(layer.convertInverseCoords(350, 450, 0)[1]).to.be.within(49.9999, 50.001);
	});
	it('can get the camera Z position', () => {
		const layer = new gdjs.Layer({name: 'My layer', visibility: true, effects:[]}, runtimeScene)
		expect(layer.getCameraZoom()).to.be(1);
		expect(layer.getWidth()).to.be(800);
		expect(layer.getHeight()).to.be(600);

		expect(layer.getCameraZ(45)).to.be.within(724.264, 724.265);
	});
	it('can update the camera Z position', () => {
		const layer = new gdjs.Layer({name: 'My layer', visibility: true, effects:[]}, runtimeScene)
		layer.setCameraZ(400, 45);

		expect(layer.getCameraZ(45)).to.be(400);
		expect(layer.getCameraZoom()).to.be.within(1.81066, 1.81067);
	});
	it('can get the camera Z position after a zoom update', () => {
		const layer = new gdjs.Layer({name: 'My layer', visibility: true, effects:[]}, runtimeScene)
		layer.setCameraZoom(2);

		expect(layer.getCameraZoom()).to.be(2);
		expect(layer.getCameraZ(45)).to.be.within(362.132, 362.133);
	});
	it('can set the camera Z position to 0', () => {
		const layer = new gdjs.Layer({name: 'My layer', visibility: true, effects:[]}, runtimeScene)
		expect(layer.getCameraZoom()).to.be(1);
		expect(layer.getCameraZ(45)).to.be.within(724.264, 724.265);
		
		layer.setCameraZ(0, 45);

		// The zoom factor is capped to avoid infinity.
		expect(layer.getCameraZoom()).to.be(Number.MAX_SAFE_INTEGER);
		// The camera Z is still 0, it's not evaluated from the zoom factor.
		expect(layer.getCameraZ(45)).to.be(0);
	});

	describe('with a camera rotated in 3D', () => {
		/**
		 * @param {number} worldScale
		 * @param {'perspective' | 'orthographic'} cameraType
		 */
		const make3DLayerWithRotatedCamera = (worldScale, cameraType) => {
			const runtimeScene = new gdjs.RuntimeScene(gdjs.getPixiRuntimeGame());
			runtimeScene.setRenderer3DWorldScale(worldScale);
			runtimeScene.addLayer({
				name: '',
				renderingType: '3d',
				cameraType,
				visibility: true,
				cameras: [],
				effects: [],
				ambientLightColorR: 0,
				ambientLightColorG: 0,
				ambientLightColorB: 0,
				isLightingLayer: false,
				followBaseLayerCamera: false,
			});
			const layer = runtimeScene.getLayer('');
			layer.setCameraX(100);
			layer.setCameraY(200);
			layer.setCameraRotationX(30);
			return layer;
		};

		/**
		 * Project a point of the scene, on the plane Z = 0, on the screen
		 * like the `@pixi/3d` renderer does for 3D objects.
		 * @param {gdjs.RuntimeLayer} layer
		 * @param {number} x
		 * @param {number} y
		 */
		const projectOnScreen = (layer, x, y) => {
			const world3D = layer.getRenderer().get3DRendererObject();
			const camera = layer.getRenderer().getCamera3D();
			if (!world3D || !camera) throw new Error('Expected a 3D layer');
			const aspect = layer.getWidth() / layer.getHeight();
			const view = new PIXI3D.Matrix4().getInverse(
				camera.getGlobalTransform(new PIXI3D.Matrix4())
			);
			const projection = new PIXI3D.Matrix4();
			if (camera.mode === 'orthographic') {
				const halfWidth = camera.orthographicSize / (camera.zoom || 1);
				const halfHeight = halfWidth / aspect;
				projection.makeOrthographic(
					-halfWidth,
					halfWidth,
					halfHeight,
					-halfHeight,
					camera.near,
					camera.far
				);
			} else {
				const fovy =
					2 *
					Math.atan(Math.tan(gdjs.toRad(camera.fov) * 0.5) / (camera.zoom || 1));
				projection.makePerspective(fovy, aspect, camera.near, camera.far);
			}
			const worldPos = new PIXI3D.Vector3(x, y, 0).applyMatrix4(
				world3D.getGlobalTransform(new PIXI3D.Matrix4())
			);
			const projected = worldPos.applyMatrix4(view).applyMatrix4(projection);
			return [
				((projected.x + 1) / 2) * layer.getWidth(),
				((1 - projected.y) / 2) * layer.getHeight(),
			];
		};

		[1, 100, 250].forEach((worldScale) => {
			['perspective', 'orthographic'].forEach((cameraType) => {
				it(`converts screen coordinates to the plane Z = 0 (${cameraType} camera, world scale: ${worldScale})`, () => {
					const layer = make3DLayerWithRotatedCamera(worldScale, cameraType);

					const [sceneX, sceneY] = layer.convertCoords(300, 400, 0, [0, 0]);
					const [screenX, screenY] = projectOnScreen(layer, sceneX, sceneY);

					expect(screenX).to.be.within(299.99, 300.01);
					expect(screenY).to.be.within(399.99, 400.01);
				});
			});

			it(`shows the scene at its size with an orthographic camera (world scale: ${worldScale})`, () => {
				const layer = make3DLayerWithRotatedCamera(worldScale, 'orthographic');
				layer.setCameraRotationX(0);
				layer.setCameraZoom(2);

				const [centerX, centerY] = projectOnScreen(layer, 100, 200);
				const [cornerX, cornerY] = projectOnScreen(
					layer,
					100 + layer.getWidth() / 4,
					200 + layer.getHeight() / 4
				);

				expect(centerX).to.be.within(
					layer.getWidth() / 2 - 0.01,
					layer.getWidth() / 2 + 0.01
				);
				expect(centerY).to.be.within(
					layer.getHeight() / 2 - 0.01,
					layer.getHeight() / 2 + 0.01
				);
				expect(cornerX).to.be.within(
					layer.getWidth() - 0.01,
					layer.getWidth() + 0.01
				);
				expect(cornerY).to.be.within(
					layer.getHeight() - 0.01,
					layer.getHeight() + 0.01
				);
			});

			it(`converts the screen center to the point looked at by the camera (world scale: ${worldScale})`, () => {
				const layer = make3DLayerWithRotatedCamera(worldScale, 'perspective');
				const cameraZ = layer.getCameraZ(45);

				const [sceneX, sceneY] = layer.convertCoords(400, 300, 0, [0, 0]);

				expect(sceneX).to.be.within(99.99, 100.01);
				// The camera rotated on X looks toward Y-.
				const expectedSceneY = 200 - cameraZ * Math.tan(gdjs.toRad(30));
				expect(sceneY).to.be.within(expectedSceneY - 0.01, expectedSceneY + 0.01);
			});
		});
	});

	it('renders a spatial layer through its scene view without a 2D projection', async () => {
		const runtimeGameWithCanvas = gdjs.getPixiRuntimeGame();
		await runtimeGameWithCanvas
			.getRenderer()
			.createStandardCanvas(document.createElement('div'));
		const runtimeSceneWithCanvas = new gdjs.RuntimeScene(runtimeGameWithCanvas);
		const layer = new gdjs.Layer(
			{ name: 'My layer', renderingType: '3d', visibility: true, effects: [] },
			runtimeSceneWithCanvas
		);
		const layerRenderer = layer.getRenderer();
		layerRenderer.updatePosition();

		const layerContainer = layerRenderer.getRendererObject();
		const view3D = layerRenderer.getView3D();
		expect(view3D).to.not.be(null);
		expect(layerContainer.children.length).to.be(0);
		expect(view3D.parent).to.be(runtimeSceneWithCanvas.getRenderer().getRendererObject());
		layerRenderer.onSceneUnloaded();
		expect(view3D.destroyed).to.be(true);
		runtimeGameWithCanvas.dispose(true);
	});
});
