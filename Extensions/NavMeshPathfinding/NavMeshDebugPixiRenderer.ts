/*
GDevelop - Pathfinding Behavior Extension
Copyright (c) 2013-2016 Florian Rival (Florian.Rival@gmail.com)
 */

namespace gdjs {
  const tileDebugDrawingColors = {
    even: 0x778ee8,
    odd: 0x5f77d6,
    rebuilt: 0xb3c2ff,
  };

  class NavMeshDebuggerPixiRenderer {
    obstaclesManager: NavMeshObstaclesManager;
    debugDrawerUtils: RecastNav.DebugDrawerUtils | null = null;
    enabled = false;
    meshes: Array<PIXI3D.Mesh3D> = [];
    material: PIXI3D.Material3D | null = null;
    isRegisteredFor2D = false;

    constructor(obstaclesManager: NavMeshObstaclesManager) {
      this.obstaclesManager = obstaclesManager;
    }

    setEnabled(
      instanceContainer: gdjs.RuntimeInstanceContainer,
      enabled: boolean
    ): void {
      this.enabled = enabled;
      if (enabled) {
        this.renderFor3D();
        if (!this.isRegisteredFor2D) {
          this.isRegisteredFor2D = true;
          this.registerFor2D(instanceContainer);
        }
      } else {
        this.removeFor3D();
      }
    }

    private registerFor2D(instanceContainer: gdjs.RuntimeInstanceContainer) {
      instanceContainer
        .getScene()
        .registerDebugDrawHook((rendererObject: PIXI.Graphics) => {
          if (!this.enabled || this.obstaclesManager.is3D) {
            return;
          }
          const { navMesh, obstacles } = this.obstaclesManager;
          if (!navMesh) {
            return;
          }
          const firstObstacle: gdjs.NavMeshObstacleRuntimeBehavior | undefined =
            obstacles.values().next().value;
          if (!firstObstacle) {
            return;
          }
          const scene = firstObstacle.owner.getRuntimeScene();
          const layer = scene.getLayer(firstObstacle.owner.getLayer());
          const workingPoint: FloatPoint = [0, 0];

          let fillColor = -1;

          if (!this.debugDrawerUtils) {
            this.debugDrawerUtils = new RecastNav.DebugDrawerUtils();
          }
          const primitives = this.debugDrawerUtils.drawNavMesh(navMesh);
          const speedScaleY = this.obstaclesManager.speedScaleY;
          for (const primitive of primitives) {
            switch (primitive.type) {
              case 'tris':
                for (let i = 0; i + 2 < primitive.vertices.length; i += 3) {
                  const [x0, y0, z0] = primitive.vertices[i];
                  if (y0 < 1) {
                    const [x1, _y1, z1] = primitive.vertices[i + 1];
                    const [x2, _y2, z2] = primitive.vertices[i + 2];
                    const color =
                      tileDebugDrawingColors[
                        this.obstaclesManager.getTileDebugDrawing(
                          (x0 + x1 + x2) / 3,
                          (z0 + z1 + z2) / 3
                        )
                      ];
                    if (color !== fillColor) {
                      if (fillColor !== -1) {
                        rendererObject.fill({ color: fillColor, alpha: 0.5 });
                      }
                      fillColor = color;
                    }

                    const positions: Array<float> = [];
                    positions.push.apply(
                      positions,
                      layer.applyLayerTransformation(
                        x0,
                        z0 * speedScaleY,
                        0,
                        workingPoint
                      )
                    );
                    positions.push.apply(
                      positions,
                      layer.applyLayerTransformation(
                        x1,
                        z1 * speedScaleY,
                        0,
                        workingPoint
                      )
                    );
                    positions.push.apply(
                      positions,
                      layer.applyLayerTransformation(
                        x2,
                        z2 * speedScaleY,
                        0,
                        workingPoint
                      )
                    );
                    rendererObject.poly(positions);
                  }
                }
                break;
            }
          }
          if (fillColor !== -1) {
            rendererObject.fill({ color: fillColor, alpha: 0.5 });
          }
        });
    }

    removeFor3D() {
      for (const mesh of this.meshes) {
        mesh.removeFromParent();
        mesh.destroy({ geometry: true, material: false });
      }
      this.meshes.length = 0;
    }

    /**
     * Free the debug drawer from the WebAssembly memory.
     */
    dispose() {
      this.removeFor3D();
      if (this.debugDrawerUtils) {
        this.debugDrawerUtils.dispose();
        this.debugDrawerUtils = null;
      }
    }

    renderFor3D() {
      this.removeFor3D();
      if (!this.enabled || !this.obstaclesManager.is3D) {
        return;
      }
      const { navMesh, obstacles } = this.obstaclesManager;
      if (!navMesh) {
        return;
      }
      const firstObstacle: gdjs.NavMeshObstacleRuntimeBehavior | undefined =
        obstacles.values().next().value;
      if (!firstObstacle) {
        return;
      }
      const scene = firstObstacle.owner.getRuntimeScene();
      const layer = scene.getLayer(firstObstacle.owner.getLayer());
      const rendererObject = layer.get3DRendererObject();
      if (!rendererObject) {
        return;
      }
      if (!this.debugDrawerUtils) {
        this.debugDrawerUtils = new RecastNav.DebugDrawerUtils();
      }
      const primitives = this.debugDrawerUtils.drawNavMesh(navMesh);
      for (const primitive of primitives) {
        switch (primitive.type) {
          case 'tris':
            const positions = new Float32Array(primitive.vertices.length * 3);
            const colors = new Float32Array(primitive.vertices.length * 4);

            for (let i = 0; i < primitive.vertices.length; i++) {
              const [x, y, z] = primitive.vertices[i];

              // Invert triangles side
              const triangleVertexIndex = i % 3;
              const vertexIndex =
                triangleVertexIndex === 0
                  ? i + 1
                  : triangleVertexIndex === 1
                    ? i - 1
                    : i;

              positions[vertexIndex * 3 + 0] = x;
              positions[vertexIndex * 3 + 1] = z;
              positions[vertexIndex * 3 + 2] = y;
            }
            for (let i = 0; i + 2 < primitive.vertices.length; i += 3) {
              const [x0, , z0] = primitive.vertices[i];
              const [x1, , z1] = primitive.vertices[i + 1];
              const [x2, , z2] = primitive.vertices[i + 2];
              const colorHex =
                tileDebugDrawingColors[
                  this.obstaclesManager.getTileDebugDrawing(
                    (x0 + x1 + x2) / 3,
                    (z0 + z1 + z2) / 3
                  )
                ];
              const r = PIXI3D.srgbToLinear(((colorHex >> 16) & 0xff) / 255);
              const g = PIXI3D.srgbToLinear(((colorHex >> 8) & 0xff) / 255);
              const b = PIXI3D.srgbToLinear((colorHex & 0xff) / 255);
              for (let vertexIndex = i; vertexIndex < i + 3; vertexIndex++) {
                colors[vertexIndex * 4 + 0] = r;
                colors[vertexIndex * 4 + 1] = g;
                colors[vertexIndex * 4 + 2] = b;
                colors[vertexIndex * 4 + 3] = 1;
              }
            }

            const geometry = new PIXI3D.Geometry3D({
              positions,
              colors,
            });

            if (!this.material) {
              this.material = new PIXI3D.Material3D({
                vertexColors: true,
              });
            }
            const mesh = new PIXI3D.Mesh3D({
              geometry,
              material: this.material,
            });
            this.meshes.push(mesh);
            rendererObject.addChild(mesh);
            break;
        }
      }
    }
  }

  // Register the class to let the engine use it.
  /**
   * @category Debugging > Debugger Renderer
   */
  export type NavMeshDebuggerRenderer = NavMeshDebuggerPixiRenderer;
  /**
   * @category Debugging > Debugger Renderer
   */
  export const NavMeshDebuggerRenderer = NavMeshDebuggerPixiRenderer;
}
