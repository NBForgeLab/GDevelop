/*
GDevelop - Physics Behavior Extension
Copyright (c) 2013-2016 Florian Rival (Florian.Rival@gmail.com)
 */
namespace gdjs {
  export interface RuntimeScene {
    physicsSharedData?: gdjs.PhysicsSharedData;
  }

  interface LegacyB2Vec2 {
    get_x(): float;
    get_y(): float;
    set_x(x: float): void;
    set_y(y: float): void;
  }

  interface LegacyB2BodyDef {
    set_type(type: integer): void;
    set_position(pos: LegacyB2Vec2): void;
    set_angle(angle: float): void;
    set_angularDamping(damping: float): void;
    set_linearDamping(damping: float): void;
    set_bullet(flag: boolean): void;
    set_fixedRotation(flag: boolean): void;
  }

  interface LegacyB2Shape {}

  interface LegacyB2CircleShape extends LegacyB2Shape {
    get_m_radius(): float;
    set_m_radius(radius: float): void;
  }

  interface LegacyB2PolygonShape extends LegacyB2Shape {
    SetAsBox(hx: float, hy: float): void;
  }

  interface LegacyB2FixtureDef {
    set_shape(shape: LegacyB2Shape): void;
    set_density(density: float): void;
    set_friction(friction: float): void;
    set_restitution(restitution: float): void;
  }

  interface LegacyB2Fixture {
    GetBody(): LegacyB2Body | null;
  }

  interface LegacyB2Body {
    gdjsAssociatedBehavior: gdjs.PhysicsRuntimeBehavior;
    CreateFixture(def: LegacyB2FixtureDef): LegacyB2Fixture;
    GetPosition(): LegacyB2Vec2;
    GetWorldCenter(): LegacyB2Vec2;
    GetAngle(): float;
    GetAngularVelocity(): float;
    SetAngularVelocity(omega: float): void;
    GetLinearVelocity(): LegacyB2Vec2;
    SetLinearVelocity(v: LegacyB2Vec2): void;
    SetTransform(position: LegacyB2Vec2, angle: float): void;
    SetAwake(flag: boolean): void;
    SetType(type: integer): void;
    SetFixedRotation(flag: boolean): void;
    SetBullet(flag: boolean): void;
    ApplyLinearImpulse(impulse: LegacyB2Vec2, point: LegacyB2Vec2): void;
    ApplyForce(force: LegacyB2Vec2, point: LegacyB2Vec2): void;
    ApplyTorque(torque: float): void;
    SetLinearDamping(damping: float): void;
    GetLinearDamping(): float;
    SetAngularDamping(damping: float): void;
    GetAngularDamping(): float;
  }

  interface LegacyB2Contact {
    GetFixtureA(): LegacyB2Fixture;
    GetFixtureB(): LegacyB2Fixture;
  }

  interface LegacyJSContactListener {
    BeginContact: (contactPtr: number) => void;
    EndContact: (contactPtr: number) => void;
    PreSolve: () => void;
    PostSolve: () => void;
  }

  interface LegacyB2Joint {}

  interface LegacyB2JointDef {}

  interface LegacyB2RevoluteJointDef extends LegacyB2JointDef {
    Initialize(
      bodyA: LegacyB2Body,
      bodyB: LegacyB2Body,
      anchor: LegacyB2Vec2
    ): void;
  }

  interface LegacyB2GearJointDef extends LegacyB2JointDef {
    set_bodyA(bodyA: LegacyB2Body): void;
    set_bodyB(bodyB: LegacyB2Body): void;
    set_joint1(joint1: LegacyB2Joint): void;
    set_joint2(joint2: LegacyB2Joint): void;
    set_ratio(ratio: float): void;
  }

  interface LegacyB2World {
    SetAutoClearForces(flag: boolean): void;
    CreateBody(def: LegacyB2BodyDef): LegacyB2Body;
    DestroyBody(body: LegacyB2Body): void;
    CreateJoint(def: LegacyB2JointDef): LegacyB2Joint;
    SetContactListener(listener: LegacyJSContactListener): void;
    Step(
      timeStep: float,
      velocityIterations: integer,
      positionIterations: integer
    ): void;
    ClearForces(): void;
    SetGravity(gravity: LegacyB2Vec2): void;
    GetGroundBody(): LegacyB2Body;
  }

  interface LegacyBox2DNamespace {
    readonly b2_staticBody: integer;
    readonly b2_dynamicBody: integer;
    readonly b2Vec2: new (x?: float, y?: float) => LegacyB2Vec2;
    readonly b2BodyDef: new () => LegacyB2BodyDef;
    readonly b2CircleShape: new () => LegacyB2CircleShape;
    readonly b2PolygonShape: new () => LegacyB2PolygonShape;
    readonly b2FixtureDef: new () => LegacyB2FixtureDef;
    readonly b2Contact: new () => LegacyB2Contact;
    readonly JSContactListener: new () => LegacyJSContactListener;
    readonly b2RevoluteJointDef: new () => LegacyB2RevoluteJointDef;
    readonly b2GearJointDef: new () => LegacyB2GearJointDef;
    readonly b2World: new (
      gravity: LegacyB2Vec2,
      doSleep?: boolean
    ) => LegacyB2World;
    wrapPointer<T>(ptr: number, targetType: new () => T): T;
    destroy(instance: LegacyB2World): void;
  }

  declare const Box2D: LegacyBox2DNamespace;

  interface PhysicsSharedDataConfig extends BehaviorSharedData {
    gravityX: float;
    gravityY: float;
    scaleX: float;
    scaleY: float;
  }

  interface PhysicsBehaviorData extends BehaviorData {
    dynamic: boolean;
    angularDamping: float;
    linearDamping: float;
    isBullet: boolean;
    fixedRotation: boolean;
    massDensity: float;
    averageFriction: float;
    averageRestitution: float;
    shapeType: string;
  }

  /**
   * Manage the common objects shared by objects having a
   * physics behavior.
   * @category Behaviors > Physics (deprecated)
   * @deprecated
   */
  export class PhysicsSharedData {
    stepped: boolean = false;
    totalTime: float = 0;
    fixedTimeStep: float;
    scaleX: float;
    scaleY: float;
    invScaleX: float;
    invScaleY: float;
    world: LegacyB2World;
    staticBody: LegacyB2Body;

    //...and prepare contact listeners
    contactListener: LegacyJSContactListener;

    constructor(
      runtimeScene: gdjs.RuntimeScene,
      sharedData: PhysicsSharedDataConfig
    ) {
      this.fixedTimeStep = 1 / 60;
      this.scaleX = sharedData.scaleX;
      this.scaleY = sharedData.scaleY;
      this.invScaleX = 1 / this.scaleX;
      this.invScaleY = 1 / this.scaleY;

      //Setup world...
      const b2World = Box2D.b2World;
      const b2Vec2 = Box2D.b2Vec2;
      this.world = new b2World(
        new b2Vec2(sharedData.gravityX, -sharedData.gravityY),
        true
      );
      this.world.SetAutoClearForces(false);
      this.staticBody = this.world.CreateBody(new Box2D.b2BodyDef());
      this.contactListener = new Box2D.JSContactListener();
      this.contactListener.BeginContact = function (contactPtr) {
        const contact = Box2D.wrapPointer(contactPtr, Box2D.b2Contact);
        const bodyA = contact.GetFixtureA().GetBody();
        const bodyB = contact.GetFixtureB().GetBody();
        if (bodyA == null || bodyB == null) {
          return;
        }
        const behaviorA = bodyA.gdjsAssociatedBehavior,
          behaviorB = bodyB.gdjsAssociatedBehavior;
        behaviorA.currentContacts.push(behaviorB);
        behaviorB.currentContacts.push(behaviorA);
      };
      this.contactListener.EndContact = function (contactPtr) {
        const contact = Box2D.wrapPointer(contactPtr, Box2D.b2Contact);
        const bodyA = contact.GetFixtureA().GetBody();
        const bodyB = contact.GetFixtureB().GetBody();
        if (bodyA == null || bodyB == null) {
          return;
        }
        const behaviorA = bodyA.gdjsAssociatedBehavior,
          behaviorB = bodyB.gdjsAssociatedBehavior;
        let i = behaviorA.currentContacts.indexOf(behaviorB);
        if (i !== -1) {
          behaviorA.currentContacts.splice(i, 1);
        }
        i = behaviorB.currentContacts.indexOf(behaviorA);
        if (i !== -1) {
          behaviorB.currentContacts.splice(i, 1);
        }
      };
      this.contactListener.PreSolve = function () {};
      this.contactListener.PostSolve = function () {};
      this.world.SetContactListener(this.contactListener);
    }

    /**
     * Get the shared data for a scene.
     */
    static getSharedData(
      runtimeScene: gdjs.RuntimeScene,
      name: string
    ): gdjs.PhysicsSharedData {
      if (!runtimeScene.physicsSharedData) {
        //Create the shared data if necessary.
        const initialData = runtimeScene.getInitialSharedDataForBehavior(
          name
        ) as PhysicsSharedDataConfig;
        runtimeScene.physicsSharedData = new gdjs.PhysicsSharedData(
          runtimeScene,
          initialData
        );
      }
      return runtimeScene.physicsSharedData;
    }

    step(dt: float): void {
      this.totalTime += dt;
      if (this.totalTime > this.fixedTimeStep) {
        let numberOfSteps = Math.floor(this.totalTime / this.fixedTimeStep);
        this.totalTime -= numberOfSteps * this.fixedTimeStep;
        if (numberOfSteps > 5) {
          numberOfSteps = 5;
        }

        //Process 5 steps at max.
        for (let a = 0; a < numberOfSteps; a++) {
          this.world.Step(this.fixedTimeStep, 6, 10);
        }
        this.world.ClearForces();
      }
      this.stepped = true;
    }
  }
  gdjs.registerRuntimeSceneUnloadedCallback(function (runtimeScene) {
    //Callback that destroys the box2d.js world of PhysicsSharedData shared data of the scene
    if (runtimeScene.physicsSharedData) {
      Box2D.destroy(runtimeScene.physicsSharedData.world);
    }
  });

  /**
   * Allows objects to be moved in a realistic way thanks to a physics engine (Box2D).
   * @category Behaviors > Physics (deprecated)
   * @deprecated
   */
  export class PhysicsRuntimeBehavior extends gdjs.RuntimeBehavior {
    _box2DBody: LegacyB2Body | null = null;
    _dynamic: boolean;
    _objectOldWidth: float = 0;
    _objectOldHeight: float = 0;
    _objectOldX: number = 0;
    _objectOldY: number = 0;
    _objectOldAngle: float = 0;
    _angularDamping: float;
    _linearDamping: float;
    _isBullet: boolean;
    _fixedRotation: boolean;
    _massDensity: float;
    _averageFriction: float;
    _averageRestitution: float;
    _shapeType: string;
    currentContacts: PhysicsRuntimeBehavior[] = [];
    _sharedData: PhysicsSharedData;

    //Temporary objects used to avoid creating garbage:
    _tempb2Vec2: LegacyB2Vec2;

    constructor(
      instanceContainer: gdjs.RuntimeInstanceContainer,
      behaviorData: PhysicsBehaviorData,
      owner: gdjs.RuntimeObject
    ) {
      super(instanceContainer, behaviorData, owner);
      this._dynamic = behaviorData.dynamic;
      this._angularDamping = behaviorData.angularDamping;
      this._linearDamping = behaviorData.linearDamping;
      this._isBullet = behaviorData.isBullet;
      this._fixedRotation = behaviorData.fixedRotation;
      this._massDensity = behaviorData.massDensity;
      this._averageFriction = behaviorData.averageFriction;
      this._averageRestitution = behaviorData.averageRestitution;
      this._shapeType = behaviorData.shapeType;
      if (this.currentContacts !== undefined) {
        this.currentContacts.length = 0;
      }
      this._sharedData = PhysicsSharedData.getSharedData(
        instanceContainer.getScene(),
        behaviorData.name
      );

      //Do not create body now: the object is not fully created.
      this._tempb2Vec2 = new Box2D.b2Vec2();
    }

    //See b2Vec2 method
    override applyBehaviorOverriding(
      behaviorData: Partial<PhysicsBehaviorData>
    ): boolean {
      if (behaviorData.dynamic !== undefined) {
        if (behaviorData.dynamic) {
          this.setDynamic();
        } else {
          this.setStatic();
        }
      }
      if (behaviorData.angularDamping !== undefined) {
        this.setAngularDamping(behaviorData.angularDamping);
      }
      if (behaviorData.linearDamping !== undefined) {
        this.setLinearDamping(behaviorData.linearDamping);
      }
      if (behaviorData.isBullet !== undefined) {
        if (behaviorData.isBullet) {
          this.setAsBullet();
        } else {
          this.dontSetAsBullet();
        }
      }
      if (behaviorData.fixedRotation !== undefined) {
        if (behaviorData.fixedRotation) {
          this.setFixedRotation();
        } else {
          this.setFreeRotation();
        }
      }

      // TODO: make these properties updatable.
      if (behaviorData.massDensity !== undefined) {
        return false;
      }
      if (behaviorData.averageFriction !== undefined) {
        return false;
      }
      if (behaviorData.averageRestitution !== undefined) {
        return false;
      }
      if (behaviorData.shapeType !== undefined) {
        return false;
      }
      return true;
    }

    onDeActivate(): void {
      if (this._box2DBody !== null) {
        this._sharedData.world.DestroyBody(this._box2DBody);
        this._box2DBody = null;
      }
    }

    onDestroy(): void {
      this.onDeActivate();
    }

    /**
     * Return a Box2D.b2Vec2 with the specified coordinates.
     * Should be used instead of doing 'new Box2D.b2Vec2(x, y)'.
     */
    b2Vec2(x: float, y: float): LegacyB2Vec2 {
      this._tempb2Vec2.set_x(x);
      this._tempb2Vec2.set_y(y);
      return this._tempb2Vec2;
    }

    createBody(): LegacyB2Body {
      //Create body from object
      const bodyDef = new Box2D.b2BodyDef();
      bodyDef.set_type(
        this._dynamic ? Box2D.b2_dynamicBody : Box2D.b2_staticBody
      );
      bodyDef.set_position(
        this.b2Vec2(
          (this.owner.getDrawableX() + this.owner.getWidth() / 2) *
            this._sharedData.invScaleX,
          -(this.owner.getDrawableY() + this.owner.getHeight() / 2) *
            this._sharedData.invScaleY
        )
      );
      bodyDef.set_angle(-gdjs.toRad(this.owner.getAngle()));
      bodyDef.set_angularDamping(
        this._angularDamping > 0 ? this._angularDamping : 0
      );
      bodyDef.set_linearDamping(
        this._linearDamping > 0 ? this._linearDamping : 0
      );
      bodyDef.set_bullet(this._isBullet);
      bodyDef.set_fixedRotation(this._fixedRotation);
      const body = this._sharedData.world.CreateBody(bodyDef);
      this._box2DBody = body;
      body.gdjsAssociatedBehavior = this;

      //We do not use SetUserData which only accept integers.

      //Setup the fixture
      let fixDef: LegacyB2FixtureDef;

      /*else if ( this._shapeType === "CustomPolygon" ) {
                //TODO
            }*/
      if (this._shapeType === 'Circle') {
        const circle = new Box2D.b2CircleShape();
        circle.set_m_radius(
          (this.owner.getWidth() * this._sharedData.invScaleX +
            this.owner.getHeight() * this._sharedData.invScaleY) /
            4
        );
        if (circle.get_m_radius() <= 0) {
          circle.set_m_radius(1);
        }
        fixDef = new Box2D.b2FixtureDef();
        fixDef.set_shape(circle);
      } else {
        //Box
        const box = new Box2D.b2PolygonShape();
        box.SetAsBox(
          ((this.owner.getWidth() > 0 ? this.owner.getWidth() : 1) *
            this._sharedData.invScaleX) /
            2,
          ((this.owner.getHeight() > 0 ? this.owner.getHeight() : 1) *
            this._sharedData.invScaleY) /
            2
        );
        fixDef = new Box2D.b2FixtureDef();
        fixDef.set_shape(box);
      }
      fixDef.set_density(this._massDensity);
      fixDef.set_friction(this._averageFriction);
      fixDef.set_restitution(this._averageRestitution);
      body.CreateFixture(fixDef);
      this._objectOldWidth = this.owner.getWidth();
      this._objectOldHeight = this.owner.getHeight();
      return body;
    }

    doStepPreEvents(instanceContainer: gdjs.RuntimeInstanceContainer): void {
      const body = this.getBox2DBody();

      //Simulate the world
      if (!this._sharedData.stepped) {
        this._sharedData.step(
          instanceContainer.getScene().getTimeManager().getElapsedTime() / 1000
        );
      }

      //Update object position according to Box2D body
      this.owner.setX(
        body.GetPosition().get_x() * this._sharedData.scaleX -
          this.owner.getWidth() / 2 +
          this.owner.getX() -
          this.owner.getDrawableX()
      );
      this.owner.setY(
        -body.GetPosition().get_y() * this._sharedData.scaleY -
          this.owner.getHeight() / 2 +
          this.owner.getY() -
          this.owner.getDrawableY()
      );
      this.owner.setAngle(-gdjs.toDegrees(body.GetAngle()));
      this._objectOldX = this.owner.getX();
      this._objectOldY = this.owner.getY();
      this._objectOldAngle = this.owner.getAngle();
    }

    getBox2DBody(): LegacyB2Body {
      if (this._box2DBody === null) {
        return this.createBody();
      }
      return this._box2DBody;
    }

    doStepPostEvents(instanceContainer: gdjs.RuntimeInstanceContainer): void {
      let body = this.getBox2DBody();

      //Ensure the Box2D body width and height are correct.
      if (
        this._objectOldWidth !== this.owner.getWidth() ||
        this._objectOldHeight !== this.owner.getHeight()
      ) {
        //Recreate the body, but remember its movement.
        const oldAngularVelocity = body.GetAngularVelocity();
        const oldXVelocity = body.GetLinearVelocity().get_x();
        const oldYVelocity = body.GetLinearVelocity().get_y();
        this._sharedData.world.DestroyBody(body);
        body = this.createBody();
        body.SetAngularVelocity(oldAngularVelocity);
        body.SetLinearVelocity(this.b2Vec2(oldXVelocity, oldYVelocity));
      }
      this._sharedData.stepped = false;

      //Ensure that the Box2D body position is correct
      if (
        this._objectOldX == this.owner.getX() &&
        this._objectOldY == this.owner.getY() &&
        this._objectOldAngle == this.owner.getAngle()
      ) {
        return;
      }
      const pos = this.b2Vec2(
        (this.owner.getDrawableX() + this.owner.getWidth() / 2) *
          this._sharedData.invScaleX,
        -(this.owner.getDrawableY() + this.owner.getHeight() / 2) *
          this._sharedData.invScaleY
      );
      body.SetTransform(pos, -gdjs.toRad(this.owner.getAngle()));
      body.SetAwake(true);
    }

    setStatic(): void {
      this._dynamic = false;
      const body = this.getBox2DBody();
      body.SetType(Box2D.b2_staticBody);
    }

    setDynamic(): void {
      this._dynamic = true;
      const body = this.getBox2DBody();
      body.SetType(Box2D.b2_dynamicBody);
      body.SetAwake(true);
    }

    setFixedRotation(): void {
      this._fixedRotation = true;
      const body = this.getBox2DBody();
      body.SetFixedRotation(true);
    }

    setFreeRotation(): void {
      this._fixedRotation = false;
      const body = this.getBox2DBody();
      body.SetFixedRotation(false);
    }

    setAsBullet(): void {
      this._isBullet = true;
      const body = this.getBox2DBody();
      body.SetBullet(true);
    }

    dontSetAsBullet(): void {
      this._isBullet = false;
      const body = this.getBox2DBody();
      body.SetBullet(false);
    }

    applyImpulse(xCoordinate: float, yCoordinate: float): void {
      const body = this.getBox2DBody();
      body.ApplyLinearImpulse(
        this.b2Vec2(xCoordinate, -yCoordinate),
        body.GetPosition()
      );
    }

    applyImpulseUsingPolarCoordinates(angle: float, length: float): void {
      angle = gdjs.toRad(angle);
      const body = this.getBox2DBody();
      body.ApplyLinearImpulse(
        this.b2Vec2(Math.cos(angle) * length, -Math.sin(angle) * length),
        body.GetPosition()
      );
    }

    applyImpulseTowardPosition(
      xPosition: float,
      yPosition: float,
      length: float
    ): void {
      const body = this.getBox2DBody();
      const angle = Math.atan2(
        yPosition * this._sharedData.invScaleY + body.GetPosition().get_y(),
        xPosition * this._sharedData.invScaleX - body.GetPosition().get_x()
      );
      body.ApplyLinearImpulse(
        this.b2Vec2(Math.cos(angle) * length, -Math.sin(angle) * length),
        body.GetPosition()
      );
    }

    applyForce(xCoordinate: float, yCoordinate: float): void {
      const body = this.getBox2DBody();
      body.ApplyForce(
        this.b2Vec2(xCoordinate, -yCoordinate),
        body.GetPosition()
      );
    }

    applyForceUsingPolarCoordinates(angle: float, length: float): void {
      angle = gdjs.toRad(angle);
      const body = this.getBox2DBody();
      body.ApplyForce(
        this.b2Vec2(Math.cos(angle) * length, -Math.sin(angle) * length),
        body.GetPosition()
      );
    }

    applyForceTowardPosition(
      xPosition: float,
      yPosition: float,
      length: float
    ): void {
      const body = this.getBox2DBody();
      const angle = Math.atan2(
        yPosition * this._sharedData.invScaleY + body.GetPosition().get_y(),
        xPosition * this._sharedData.invScaleX - body.GetPosition().get_x()
      );
      body.ApplyForce(
        this.b2Vec2(Math.cos(angle) * length, -Math.sin(angle) * length),
        body.GetPosition()
      );
    }

    applyTorque(torque: float): void {
      const body = this.getBox2DBody();
      body.ApplyTorque(torque);
    }

    setLinearVelocity(xVelocity: float, yVelocity: float): void {
      const body = this.getBox2DBody();
      body.SetLinearVelocity(this.b2Vec2(xVelocity, -yVelocity));
    }

    setAngularVelocity(angularVelocity: float): void {
      const body = this.getBox2DBody();
      body.SetAngularVelocity(angularVelocity);
    }

    setLinearDamping(linearDamping: float): void {
      const body = this.getBox2DBody();
      body.SetLinearDamping(linearDamping);
    }

    setAngularDamping(angularDamping: float): void {
      const body = this.getBox2DBody();
      body.SetAngularDamping(angularDamping);
    }

    addRevoluteJointBetweenObjects(
      object: gdjs.RuntimeObject | null,
      scene: gdjs.RuntimeScene,
      xPosRelativeToMassCenter: float,
      yPosRelativeToMassCenter: float
    ): void {
      const body = this.getBox2DBody();
      if (object == null || !object.hasBehavior(this.name)) {
        return;
      }
      const otherBehavior = object.getBehavior(this.name);
      if (!(otherBehavior instanceof gdjs.PhysicsRuntimeBehavior)) {
        return;
      }
      const otherBody = otherBehavior.getBox2DBody();
      if (body == otherBody) {
        return;
      }
      const jointDef = new Box2D.b2RevoluteJointDef();
      jointDef.Initialize(
        body,
        otherBody,
        this.b2Vec2(
          xPosRelativeToMassCenter * this._sharedData.invScaleX +
            body.GetWorldCenter().get_x(),
          yPosRelativeToMassCenter * this._sharedData.invScaleY +
            body.GetWorldCenter().get_y()
        )
      );
      this._sharedData.world.CreateJoint(jointDef);
    }

    addRevoluteJoint(xPosition: float, yPosition: float): void {
      const body = this.getBox2DBody();
      const jointDef = new Box2D.b2RevoluteJointDef();
      jointDef.Initialize(
        body,
        this._sharedData.staticBody,
        this.b2Vec2(
          xPosition * this._sharedData.invScaleX,
          -yPosition * this._sharedData.invScaleY
        )
      );
      this._sharedData.world.CreateJoint(jointDef);
    }

    setGravity(xGravity: float, yGravity: float): void {
      this.getBox2DBody();
      this._sharedData.world.SetGravity(this.b2Vec2(xGravity, -yGravity));
    }

    addGearJointBetweenObjects(
      object: gdjs.RuntimeObject | null,
      ratio: float
    ): void {
      const body = this.getBox2DBody();
      if (object == null || !object.hasBehavior(this.name)) {
        return;
      }
      const otherBehavior = object.getBehavior(this.name);
      if (!(otherBehavior instanceof gdjs.PhysicsRuntimeBehavior)) {
        return;
      }
      const otherBody = otherBehavior.getBox2DBody();
      if (body == otherBody) {
        return;
      }

      //Gear joint need a revolute joint to the ground for the two objects
      const jointDef1 = new Box2D.b2RevoluteJointDef();
      jointDef1.Initialize(
        this._sharedData.world.GetGroundBody(),
        body,
        body.GetWorldCenter()
      );
      const jointDef2 = new Box2D.b2RevoluteJointDef();
      jointDef2.Initialize(
        this._sharedData.world.GetGroundBody(),
        otherBody,
        otherBody.GetWorldCenter()
      );
      const jointDef = new Box2D.b2GearJointDef();
      jointDef.set_bodyA(body);
      jointDef.set_bodyB(otherBody);
      jointDef.set_joint1(this._sharedData.world.CreateJoint(jointDef1));
      jointDef.set_joint2(this._sharedData.world.CreateJoint(jointDef2));
      jointDef.set_ratio(ratio * 3.14159);
      this._sharedData.world.CreateJoint(jointDef);
    }

    setLinearVelocityX(xVelocity: float): void {
      const body = this.getBox2DBody();
      body.SetLinearVelocity(
        this.b2Vec2(xVelocity, body.GetLinearVelocity().get_y())
      );
    }

    setLinearVelocityY(yVelocity: float): void {
      const body = this.getBox2DBody();
      body.SetLinearVelocity(
        this.b2Vec2(body.GetLinearVelocity().get_x(), -yVelocity)
      );
    }

    getLinearVelocityX(): float {
      const body = this.getBox2DBody();
      return body.GetLinearVelocity().get_x();
    }

    getLinearVelocityY(): float {
      const body = this.getBox2DBody();
      return -body.GetLinearVelocity().get_y();
    }

    getLinearVelocity(): float {
      const body = this.getBox2DBody();
      return Math.sqrt(
        body.GetLinearVelocity().get_x() * body.GetLinearVelocity().get_x() +
          body.GetLinearVelocity().get_y() * body.GetLinearVelocity().get_y()
      );
    }

    getAngularVelocity(): float {
      const body = this.getBox2DBody();
      return body.GetAngularVelocity();
    }

    getLinearDamping(): float {
      const body = this.getBox2DBody();
      return body.GetLinearDamping();
    }

    getAngularDamping(): float {
      const body = this.getBox2DBody();
      return body.GetAngularDamping();
    }

    collisionWith(otherObjectsTable: Hashtable<gdjs.RuntimeObject[]>): boolean {
      this.getBox2DBody();

      //Getting a list of all objects which are tested
      const objects = gdjs.staticArray<gdjs.RuntimeObject>(
        PhysicsRuntimeBehavior.prototype.collisionWith
      );
      objects.length = 0;
      const objectsLists = gdjs.staticArray2<gdjs.RuntimeObject[]>(
        PhysicsRuntimeBehavior.prototype.collisionWith
      );
      otherObjectsTable.values(objectsLists);
      for (let i = 0, len = objectsLists.length; i < len; ++i) {
        objects.push.apply(objects, objectsLists[i]);
      }

      //Test if an object of the list is in collision with our object.
      for (let i = 0, len = objects.length; i < len; ++i) {
        for (let j = 0, lenj = this.currentContacts.length; j < lenj; ++j) {
          if (this.currentContacts[j].owner.id === objects[i].id) {
            return true;
          }
        }
      }
      return false;
    }

    isStatic(): boolean {
      return !this._dynamic;
    }

    isDynamic(): boolean {
      return this._dynamic;
    }
  }

  gdjs.registerBehavior(
    'PhysicsBehavior::PhysicsBehavior',
    gdjs.PhysicsRuntimeBehavior
  );
}
