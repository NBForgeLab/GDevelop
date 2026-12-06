import type { BaseMaterial3D, Container3D, Mesh3D, stateFor3D } from '@pixi/3d';

/** Keeps front-face orientation consistent with the full transform of each glTF mesh. */
export class Model3DWinding {
  private readonly mirroredMaterials = new Map<
    BaseMaterial3D,
    BaseMaterial3D
  >();
  private readonly originalMaterials = new Map<
    BaseMaterial3D,
    BaseMaterial3D
  >();

  constructor(
    private readonly pixi3D: {
      BaseMaterial3D: typeof BaseMaterial3D;
      Mesh3D: typeof Mesh3D;
      stateFor3D: typeof stateFor3D;
    },
    private readonly options: { shadowFrontFaceClockwise: boolean }
  ) {}

  update(model: Container3D): void {
    let mirrored = false;
    for (let parent = model.parent; parent; parent = parent.parent) {
      mirrored = mirrored !== this.reversesWinding(parent);
    }
    this.updateNode(model, mirrored);
  }

  private reversesWinding(node: Container3D): boolean {
    const { x, y, z } = node.scale;
    // Rotation preserves orientation. Only the sign of each scale contributes.
    const negativeAxes = Number(x < 0) + Number(y < 0) + Number(z < 0);
    return negativeAxes % 2 === 1;
  }

  private updateNode(node: Container3D, parentMirrored: boolean): void {
    const mirrored = parentMirrored !== this.reversesWinding(node);
    if (
      node instanceof this.pixi3D.Mesh3D &&
      node.material !== this.pixi3D.BaseMaterial3D.EMPTY
    ) {
      const original =
        this.originalMaterials.get(node.material) ?? node.material;
      const material = mirrored ? this.getMirroredMaterial(original) : original;
      if (node.material !== material) node.material = material;
    }
    for (const child of node.children) this.updateNode(child, mirrored);
  }

  private getMirroredMaterial(original: BaseMaterial3D): BaseMaterial3D {
    const existing = this.mirroredMaterials.get(original);
    if (existing) return existing;

    // Shadow passes can choose their own front face independently of the
    // main pass. Reverse the winding used by the renderer's shadow pass.
    const shadowState = this.pixi3D.stateFor3D();
    shadowState.clockwiseFrontFace = !this.options.shadowFrontFaceClockwise;
    const mirrored = original.clone({
      passes: { shadow: { state: shadowState } },
    });
    // The override declares draw state. Each mesh's castShadow still controls membership.
    mirrored.disablePass('shadow');
    mirrored.state.clockwiseFrontFace = !original.state.clockwiseFrontFace;

    this.mirroredMaterials.set(original, mirrored);
    this.originalMaterials.set(mirrored, original);
    return mirrored;
  }

  /** Call after removing the model's meshes from the scene. */
  destroy(): void {
    for (const material of this.mirroredMaterials.values()) material.destroy();
    this.mirroredMaterials.clear();
    this.originalMaterials.clear();
  }
}
