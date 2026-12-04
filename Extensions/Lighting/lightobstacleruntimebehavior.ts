namespace gdjs {
  interface RBushBBox {
    minX: float;
    minY: float;
    maxX: float;
    maxY: float;
  }

  interface RBush<T extends RBushBBox> {
    insert(item: T): void;
    remove(item: T): void;
    search(bbox: RBushBBox): T[];
  }

  declare var rbush: new <T extends RBushBBox>() => RBush<T>;

  interface InstanceContainerWithLightObstaclesManager
    extends gdjs.RuntimeInstanceContainer {
    _lightObstaclesManager?: gdjs.LightObstaclesManager;
  }

  /**
   * @category Behaviors > 2D Light Obstacle
   */
  export class LightObstaclesManager {
    _obstacleRBush: RBush<
      gdjs.BehaviorRBushAABB<gdjs.LightObstacleRuntimeBehavior>
    >;

    constructor(instanceContainer: gdjs.RuntimeInstanceContainer) {
      this._obstacleRBush = new rbush();
    }

    /**
     * Get the light obstacles manager of an instance container.
     */
    static getManager(
      instanceContainer: gdjs.RuntimeInstanceContainer
    ): gdjs.LightObstaclesManager {
      const container =
        instanceContainer as InstanceContainerWithLightObstaclesManager;
      if (!container._lightObstaclesManager) {
        // Create the shared manager if necessary.
        container._lightObstaclesManager = new gdjs.LightObstaclesManager(
          instanceContainer
        );
      }
      return container._lightObstaclesManager;
    }

    /**
     * Add a light obstacle to the list of existing obstacles.
     */
    addObstacle(obstacle: gdjs.LightObstacleRuntimeBehavior) {
      if (obstacle.currentRBushAABB)
        obstacle.currentRBushAABB.updateAABBFromOwner();
      else obstacle.currentRBushAABB = new gdjs.BehaviorRBushAABB(obstacle);
      this._obstacleRBush.insert(obstacle.currentRBushAABB);
    }

    /**
     * Remove a light obstacle from the list of existing obstacles. Be sure that the obstacle was
     * added before.
     */
    removeObstacle(obstacle: gdjs.LightObstacleRuntimeBehavior) {
      if (obstacle.currentRBushAABB) {
        this._obstacleRBush.remove(obstacle.currentRBushAABB);
      }
    }

    /**
     * Returns all the light obstacles around the specified object.
     * @param object The object
     * @param radius Radius of the area to be searched.
     * @param result An array with all obstacles near the object.
     */
    getAllObstaclesAround(
      object: gdjs.RuntimeObject,
      radius: number,
      result: gdjs.LightObstacleRuntimeBehavior[]
    ): void {
      // TODO: This would better be done using the object AABB (getAABB), as (`getCenterX`;`getCenterY`) point
      // is not necessarily in the middle of the object (for sprites for example).
      const x = object.getX();
      const y = object.getY();
      const searchArea = gdjs.staticObject<RBushBBox>(
        LightObstaclesManager.prototype.getAllObstaclesAround
      );
      searchArea.minX = x - radius;
      searchArea.minY = y - radius;
      searchArea.maxX = x + radius;
      searchArea.maxY = y + radius;
      const nearbyObstacles: gdjs.BehaviorRBushAABB<gdjs.LightObstacleRuntimeBehavior>[] =
        this._obstacleRBush.search(searchArea);
      // Overwritten then truncated, rather than emptied then filled, to keep
      // the memory of the array.
      for (let i = 0; i < nearbyObstacles.length; i++) {
        result[i] = nearbyObstacles[i].behavior;
      }
      result.length = nearbyObstacles.length;
    }
  }

  /**
   * @category Behaviors > 2D Light Obstacle
   */
  export class LightObstacleRuntimeBehavior extends gdjs.RuntimeBehavior {
    currentRBushAABB: gdjs.BehaviorRBushAABB<LightObstacleRuntimeBehavior> | null =
      null;
    _manager: gdjs.LightObstaclesManager;
    _registeredInManager: boolean = false;

    constructor(
      instanceContainer: gdjs.RuntimeInstanceContainer,
      behaviorData: BehaviorData,
      owner: gdjs.RuntimeObject
    ) {
      super(instanceContainer, behaviorData, owner);
      this._manager = LightObstaclesManager.getManager(instanceContainer);
    }

    doStepPreEvents(instanceContainer: gdjs.RuntimeInstanceContainer) {
      // Make sure the obstacle is or is not in the obstacles manager.
      if (!this.activated() && this._registeredInManager) {
        this._manager.removeObstacle(this);
        this._registeredInManager = false;
      } else {
        if (this.activated() && !this._registeredInManager) {
          this._manager.addObstacle(this);
          this._registeredInManager = true;
        }
      }

      // Track changes of the obstacle bounding box: when it moves, is
      // resized, rotated, flipped or changes of animation.
      const rbushAABB = this.currentRBushAABB;
      if (this._registeredInManager && rbushAABB) {
        const aabb = this.owner.getAABB();
        if (
          rbushAABB.minX !== aabb.min[0] ||
          rbushAABB.minY !== aabb.min[1] ||
          rbushAABB.maxX !== aabb.max[0] ||
          rbushAABB.maxY !== aabb.max[1]
        ) {
          this._manager.removeObstacle(this);
          this._manager.addObstacle(this);
        }
      }
    }

    onDestroy() {
      if (this._manager && this._registeredInManager) {
        this._manager.removeObstacle(this);
      }
    }

    onActivate() {
      if (this._registeredInManager) {
        return;
      }
      this._manager.addObstacle(this);
      this._registeredInManager = true;
    }

    onDeActivate() {
      if (!this._registeredInManager) {
        return;
      }
      this._manager.removeObstacle(this);
      this._registeredInManager = false;
    }
  }
  gdjs.registerBehavior(
    'Lighting::LightObstacleBehavior',
    gdjs.LightObstacleRuntimeBehavior
  );
}
