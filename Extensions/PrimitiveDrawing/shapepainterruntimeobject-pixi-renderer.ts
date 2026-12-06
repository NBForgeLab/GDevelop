namespace gdjs {
  /** @category Renderers > Shape Painter */
  class ShapePainterRuntimeObjectPixiRenderer {
    _object: gdjs.ShapePainterRuntimeObject;
    _graphics: PIXI.Graphics;
    /**
     * Graphics positions can need updates when shapes are added,
     * this avoids to do it each time.
     */
    _positionXIsUpToDate = false;
    /**
     * Graphics positions can need updates when shapes are added,
     * this avoids to do it each time.
     */
    _positionYIsUpToDate = false;
    /**
     * This allows to use the transformation of the renderer
     * and compute it only when necessary.
     */
    _transformationIsUpToDate = false;

    _antialiasingFilter: null | PIXI.Filter = null;

    _placeholder: PIXI.Sprite | null = null;

    private static readonly _positionForTransformation: PIXI.PointData = {
      x: 0,
      y: 0,
    };

    constructor(
      runtimeObject: gdjs.ShapePainterRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      this._object = runtimeObject;
      this._graphics = new PIXI.Graphics();
      instanceContainer
        .getLayer('')
        .getRenderer()
        .addRendererObject(this._graphics, runtimeObject.getZOrder());
      this.updateAntialiasing();
    }

    getRendererObject() {
      return this._graphics;
    }

    clear() {
      this._graphics.clear();
      this.invalidateBounds();
    }

    private _fillAndStroke() {
      this._graphics.fill({
        color: this._object._fillColor,
        alpha: this._object._fillOpacity / 255,
      });
      if (this._object._outlineSize > 0 && this._object._outlineOpacity > 0) {
        this._graphics.stroke({
          width: this._object._outlineSize,
          color: this._object._outlineColor,
          alpha: this._object._outlineOpacity / 255,
        });
      }
    }

    drawRectangle(x1: float, y1: float, x2: float, y2: float) {
      this._graphics.rect(x1, y1, x2 - x1, y2 - y1);
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawCircle(x: float, y: float, radius: float) {
      this._graphics.circle(x, y, radius);
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawLine(x1: float, y1: float, x2: float, y2: float, thickness: float) {
      if (y2 === y1) {
        this._graphics.rect(x1, y1 - thickness / 2, x2 - x1, thickness);
      } else {
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const xIncrement = Math.sin(angle) * thickness;
        const yIncrement = Math.cos(angle) * thickness;
        this._graphics.poly([
          x1 + xIncrement,
          y1 - yIncrement,
          x1 - xIncrement,
          y1 + yIncrement,
          x2 - xIncrement,
          y2 + yIncrement,
          x2 + xIncrement,
          y2 - yIncrement,
        ]);
      }
      this._graphics.fill({
        color: this._object._fillColor,
        alpha: this._object._fillOpacity / 255,
      });
      this.invalidateBounds();
    }

    drawLineV2(x1: float, y1: float, x2: float, y2: float, thickness: float) {
      this._graphics.moveTo(x1, y1);
      this._graphics.lineTo(x2, y2);
      this._graphics.stroke({
        width: thickness,
        color: this._object._outlineColor,
        alpha: this._object._outlineOpacity / 255,
      });
      this.invalidateBounds();
    }

    drawEllipse(x1: float, y1: float, width: float, height: float) {
      this._graphics.ellipse(x1, y1, width / 2, height / 2);
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawRoundedRectangle(
      x1: float,
      y1: float,
      x2: float,
      y2: float,
      radius: float
    ) {
      this._graphics.roundRect(x1, y1, x2 - x1, y2 - y1, radius);
      this._graphics.closePath();
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawFilletRectangle(
      x1: float,
      y1: float,
      x2: float,
      y2: float,
      fillet: float
    ) {
      this._graphics.filletRect(x1, y1, x2 - x1, y2 - y1, fillet);
      this._graphics.closePath();
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawChamferRectangle(
      x1: float,
      y1: float,
      x2: float,
      y2: float,
      chamfer: float
    ) {
      this._graphics.chamferRect(x1, y1, x2 - x1, y2 - y1, chamfer);
      this._graphics.closePath();
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawTorus(
      x1: float,
      y1: float,
      innerRadius: float,
      outerRadius: float,
      startArc: float,
      endArc: float
    ) {
      const startRad = startArc ? gdjs.toRad(startArc) : 0;
      const endRad = endArc ? gdjs.toRad(endArc) : 0;
      if (Math.abs(endRad - startRad) >= Math.PI * 2 || endRad === startRad) {
        // In PixiJS v8 `cut()` punches a hole into the preceding `fill()`.
        this._graphics.circle(x1, y1, outerRadius);
        this._graphics.fill({
          color: this._object._fillColor,
          alpha: this._object._fillOpacity / 255,
        });
        if (innerRadius > 0) {
          this._graphics.circle(x1, y1, innerRadius).cut();
        }
        if (this._object._outlineSize > 0 && this._object._outlineOpacity > 0) {
          const strokeStyle = {
            width: this._object._outlineSize,
            color: this._object._outlineColor,
            alpha: this._object._outlineOpacity / 255,
          };
          this._graphics.circle(x1, y1, outerRadius).stroke(strokeStyle);
          if (innerRadius > 0) {
            this._graphics.circle(x1, y1, innerRadius).stroke(strokeStyle);
          }
        }
      } else {
        this._graphics
          .arc(x1, y1, outerRadius, startRad, endRad, false)
          .arc(x1, y1, innerRadius, endRad, startRad, true)
          .closePath();
        this._fillAndStroke();
      }
      this.invalidateBounds();
    }

    drawRegularPolygon(
      x1: float,
      y1: float,
      sides: float,
      radius: float,
      rotation: float
    ) {
      this._graphics.regularPoly(
        x1,
        y1,
        radius,
        sides,
        rotation ? gdjs.toRad(rotation) : 0
      );
      this._graphics.closePath();
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawStar(
      x1: float,
      y1: float,
      points: float,
      radius: float,
      innerRadius: float,
      rotation: float
    ) {
      this._graphics.star(
        x1,
        y1,
        points,
        radius,
        innerRadius ? innerRadius : radius / 2,
        rotation ? gdjs.toRad(rotation) : 0
      );
      this._graphics.closePath();
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawArc(
      x1: float,
      y1: float,
      radius: float,
      startAngle: float,
      endAngle: float,
      anticlockwise: boolean,
      closePath: boolean
    ) {
      this._graphics.moveTo(
        x1 + radius * Math.cos(gdjs.toRad(startAngle)),
        y1 + radius * Math.sin(gdjs.toRad(startAngle))
      );
      this._graphics.arc(
        x1,
        y1,
        radius,
        gdjs.toRad(startAngle),
        gdjs.toRad(endAngle),
        anticlockwise ? true : false
      );
      if (closePath) {
        this._graphics.closePath();
      }
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawBezierCurve(
      x1: float,
      y1: float,
      cpX: float,
      cpY: float,
      cpX2: float,
      cpY2: float,
      x2: float,
      y2: float
    ) {
      this._graphics.moveTo(x1, y1);
      this._graphics.bezierCurveTo(cpX, cpY, cpX2, cpY2, x2, y2);
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawQuadraticCurve(
      x1: float,
      y1: float,
      cpX: float,
      cpY: float,
      x2: float,
      y2: float
    ) {
      this._graphics.moveTo(x1, y1);
      this._graphics.quadraticCurveTo(cpX, cpY, x2, y2);
      this._fillAndStroke();
      this.invalidateBounds();
    }

    beginFillPath() {
      this._graphics.beginPath();
    }

    endFillPath() {
      this._fillAndStroke();
      this.invalidateBounds();
    }

    drawPathMoveTo(x1: float, y1: float) {
      this._graphics.moveTo(x1, y1);
    }

    drawPathLineTo(x1: float, y1: float) {
      this._graphics.lineTo(x1, y1);
      this.invalidateBounds();
    }

    drawPathBezierCurveTo(
      cpX: float,
      cpY: float,
      cpX2: float,
      cpY2: float,
      toX: float,
      toY: float
    ) {
      this._graphics.bezierCurveTo(cpX, cpY, cpX2, cpY2, toX, toY);
      this.invalidateBounds();
    }

    drawPathArc(
      x1: float,
      y1: float,
      radius: float,
      startAngle: float,
      endAngle: float,
      anticlockwise: boolean
    ) {
      this._graphics.arc(
        x1,
        y1,
        radius,
        gdjs.toRad(startAngle),
        gdjs.toRad(endAngle),
        anticlockwise ? true : false
      );
      this.invalidateBounds();
    }

    drawPathQuadraticCurveTo(cpX: float, cpY: float, toX: float, toY: float) {
      this._graphics.quadraticCurveTo(cpX, cpY, toX, toY);
      this.invalidateBounds();
    }

    closePath() {
      this._graphics.closePath();
      this.invalidateBounds();
    }

    updateOutline(): void {
      this._graphics.setStrokeStyle({
        width: this._object._outlineSize,
        color: this._object._outlineColor,
        alpha: this._object._outlineOpacity / 255,
      });
    }

    invalidateBounds() {
      this._object.invalidateBounds();
      this._positionXIsUpToDate = false;
      this._positionYIsUpToDate = false;
    }

    updatePreRender(): void {
      this.updatePositionIfNeeded();

      const game = this._object.getRuntimeScene().getGame();
      if (
        game.isInGameEdition() &&
        this._graphics.context.instructions.length === 0
      ) {
        if (!this._placeholder && this._graphics.parent) {
          const texture = game
            .getImageManager()
            .getPIXITexture('InGameEditor-ShapePainterIcon');
          this._placeholder = new PIXI.Sprite(texture);
          this._graphics.parent.addChild(this._placeholder);
        }
        if (this._placeholder) {
          this._placeholder.position.set(
            this._graphics.position.x,
            this._graphics.position.y
          );
        }
      } else if (this._placeholder) {
        this._placeholder.removeFromParent();
        this._placeholder.destroy();
        this._placeholder = null;
      }
    }

    updatePositionX(): void {
      if (this._object._useAbsoluteCoordinates) {
        this._graphics.pivot.x = 0;
        this._graphics.position.x = 0;
      } else {
        // Make the drawing rotate around the rotation center.
        this._graphics.pivot.x = this._object.getRotationCenterX();
        // Multiply by the scale to have the scale anchor
        // at the object position instead of the center.
        this._graphics.position.x =
          this._object.x +
          this._graphics.pivot.x * Math.abs(this._graphics.scale.x);
      }
      this._transformationIsUpToDate = false;
    }

    updatePositionY(): void {
      if (this._object._useAbsoluteCoordinates) {
        this._graphics.pivot.y = 0;
        this._graphics.position.y = 0;
      } else {
        this._graphics.pivot.y = this._object.getRotationCenterY();
        this._graphics.position.y =
          this._object.y +
          this._graphics.pivot.y * Math.abs(this._graphics.scale.y);
      }
      this._transformationIsUpToDate = false;
    }

    updatePositionIfNeeded() {
      if (!this._positionXIsUpToDate) {
        this.updatePositionX();
        this._positionXIsUpToDate = true;
      }
      if (!this._positionYIsUpToDate) {
        this.updatePositionY();
        this._positionYIsUpToDate = true;
      }
    }

    updateTransformationIfNeeded() {
      if (!this._transformationIsUpToDate) {
        this.updatePositionIfNeeded();
        this._graphics.updateLocalTransform();
      }
      this._transformationIsUpToDate = true;
    }

    updateRotationCenter(): void {
      // The pivot and position depends on the rotation center point.
      this._positionXIsUpToDate = false;
      this._positionYIsUpToDate = false;
      // The whole transformation changes based on the rotation center point.
      this._transformationIsUpToDate = false;
    }

    updateAngle(): void {
      if (this._object._useAbsoluteCoordinates) {
        this._graphics.angle = 0;
      } else {
        this._graphics.angle = this._object.angle;
      }
      this._transformationIsUpToDate = false;
    }

    updateScaleX(): void {
      if (this._object._useAbsoluteCoordinates) {
        this._graphics.scale.x = 1;
      } else {
        this._graphics.scale.x = this._object._scaleX;
      }
      // updatePositionX() uses scale.x
      this._positionXIsUpToDate = false;
      this._transformationIsUpToDate = false;
    }

    updateScaleY(): void {
      if (this._object._useAbsoluteCoordinates) {
        this._graphics.scale.y = 1;
      } else {
        this._graphics.scale.y = this._object._scaleY;
      }
      // updatePositionY() uses scale.y
      this._positionYIsUpToDate = false;
      this._transformationIsUpToDate = false;
    }

    getDrawableX(): float {
      if (this._object._useAbsoluteCoordinates) {
        return this._graphics.getLocalBounds().left;
      }
      let localBound = this._graphics.getLocalBounds().left;
      if (this._object._flippedX) {
        const rotationCenterX = this._object.getRotationCenterX();
        localBound = 2 * rotationCenterX - localBound;
      }
      // When new shape are drawn, the bounds of the object can extend.
      // The object position stays the same but (drawableX; drawableY) can change.
      return (
        this._object.getX() + localBound * Math.abs(this._graphics.scale.x)
      );
    }

    getDrawableY(): float {
      if (this._object._useAbsoluteCoordinates) {
        return this._graphics.getLocalBounds().top;
      }
      let localBound = this._graphics.getLocalBounds().top;
      if (this._object._flippedY) {
        const rotationCenterY = this._object.getRotationCenterY();
        localBound = 2 * rotationCenterY - localBound;
      }
      return (
        this._object.getY() + localBound * Math.abs(this._graphics.scale.y)
      );
    }

    getWidth(): float {
      return this._graphics.width;
    }

    getHeight(): float {
      return this._graphics.height;
    }

    getUnscaledWidth(): float {
      return this._graphics.getLocalBounds().width;
    }

    getUnscaledHeight(): float {
      return this._graphics.getLocalBounds().height;
    }

    /**
     * @returns The drawing origin relatively to the drawable top left corner.
     */
    getFrameRelativeOriginX() {
      return -this._graphics.getLocalBounds().left;
    }

    /**
     * @returns The drawing origin relatively to the drawable top left corner.
     */
    getFrameRelativeOriginY() {
      return -this._graphics.getLocalBounds().top;
    }

    transformToDrawing(point: FloatPoint): FloatPoint {
      this.updateTransformationIfNeeded();
      const position =
        ShapePainterRuntimeObjectPixiRenderer._positionForTransformation;
      position.x = point[0];
      position.y = point[1];
      this._graphics.localTransform.applyInverse(position, position);
      point[0] = position.x;
      point[1] = position.y;
      return point;
    }

    transformToScene(point: FloatPoint): FloatPoint {
      this.updateTransformationIfNeeded();
      const position =
        ShapePainterRuntimeObjectPixiRenderer._positionForTransformation;
      position.x = point[0];
      position.y = point[1];
      this._graphics.localTransform.apply(position, position);
      point[0] = position.x;
      point[1] = position.y;
      return point;
    }

    updateAntialiasing(): void {
      if (this._object.getAntialiasing() !== 'none') {
        if (!this._antialiasingFilter) {
          this._antialiasingFilter = new PIXI.AlphaFilter({
            alpha: 1,
            antialias: 'on',
          });
        }

        const antialiasingFilter = this._antialiasingFilter;
        antialiasingFilter.enabled = true;
        antialiasingFilter.antialias = 'on';

        const currentFilters = this._graphics.filters || [];
        // Do not apply the filter if it is already present on the object.
        if (currentFilters.indexOf(antialiasingFilter) === -1) {
          this._graphics.filters = [...currentFilters, antialiasingFilter];
        }
      } else if (this._antialiasingFilter !== null) {
        const currentFilters = this._graphics.filters;
        if (!currentFilters) {
          return;
        }
        const antialiasingFilterIndex = currentFilters.indexOf(
          this._antialiasingFilter
        );

        if (antialiasingFilterIndex !== -1) {
          this._graphics.filters = currentFilters.filter(
            (filter) => filter !== this._antialiasingFilter
          );
        }
      }
    }

    destroy(): void {
      this._graphics.destroy();
      if (this._placeholder) {
        this._placeholder.removeFromParent();
        this._placeholder.destroy();
        this._placeholder = null;
      }
    }
  }

  /** @category Renderers > Shape Painter */
  export const ShapePainterRuntimeObjectRenderer =
    ShapePainterRuntimeObjectPixiRenderer;
  /** @category Renderers > Shape Painter */
  export type ShapePainterRuntimeObjectRenderer =
    ShapePainterRuntimeObjectPixiRenderer;
}
