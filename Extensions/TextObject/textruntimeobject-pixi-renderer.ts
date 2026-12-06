namespace gdjs {
  class TextRuntimeObjectPixiRenderer {
    _object: gdjs.TextRuntimeObject;
    _fontManager: gdjs.FontFaceObserverFontManager;
    _text: PIXI.Text;
    _isPositionDirty: boolean = true;
    _positionScaleX: float = 1;
    _positionScaleY: float = 1;
    _hasBeenPreRendered: boolean = false;
    _areDimensionsDirty: boolean = true;
    _cachedTextWidth: float = 0;
    _cachedTextHeight: float = 0;

    constructor(
      runtimeObject: gdjs.TextRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      this._object = runtimeObject;
      this._fontManager = instanceContainer.getGame().getFontManager();
      this._text = new PIXI.Text(' ', { align: 'left' });
      this._text.anchor.x = 0.5;
      this._text.anchor.y = 0.5;
      instanceContainer
        .getLayer('')
        .getRenderer()
        .addRendererObject(this._text, runtimeObject.getZOrder());
      this._text.text =
        runtimeObject._str.length === 0 ? ' ' : runtimeObject._str;

      this.updateStyle();
    }

    getRendererObject() {
      return this._text;
    }

    private _isVisibleInHierarchy(): boolean {
      let node: PIXI.Container | null = this._text;
      while (node) {
        if (!node.visible) return false;
        node = node.parent;
      }
      return true;
    }

    private _requestPositionUpdate(): void {
      this._positionScaleX = this._text.scale.x;
      this._positionScaleY = this._text.scale.y;
      this._isPositionDirty = true;
    }

    ensureUpToDate() {
      if (!this._hasBeenPreRendered) {
        // The first pre-render places the text with the scale it has then,
        // so a scale set after the creation (to tween it from 0) is used.
        this._hasBeenPreRendered = true;
        this._requestPositionUpdate();
      }
      if (!this._isVisibleInHierarchy()) {
        return;
      }
      if (this._isPositionDirty) {
        this._applyPosition();
      }
    }

    updateStyle(): void {
      const fontName =
        '"' + this._fontManager.getFontFamily(this._object._fontName) + '"';
      const style = this._text.style;
      style.fontStyle = this._object._italic ? 'italic' : 'normal';
      style.fontWeight = this._object._bold ? 'bold' : 'normal';
      style.fontSize = this._object._characterSize;
      style.fontFamily = fontName;
      if (this._object._useGradient) {
        const colors = this._getGradientHex();
        const colorStops = colors.map((color, index) => ({
          offset: colors.length > 1 ? index / (colors.length - 1) : 0,
          color,
        }));
        style.fill = new PIXI.FillGradient({
          type: 'linear',
          start: { x: 0, y: 0 },
          end:
            this._object._gradientType === 'LINEAR_VERTICAL'
              ? { x: 0, y: 1 }
              : { x: 1, y: 0 },
          colorStops,
          textureSpace: 'local',
        });
      } else {
        style.fill = this._getColorHex();
      }
      style.align = this._object._textAlign as PIXI.TextStyleAlign;
      style.wordWrap = this._object._wrapping;
      style.wordWrapWidth = this._object._wrappingWidth;
      style.breakWords = true;
      const strokeThickness = this._object._isOutlineEnabled
        ? this._object._outlineThickness
        : 0;
      style.stroke =
        strokeThickness > 0
          ? {
              color: gdjs.rgbToHexNumber(
                this._object._outlineColor[0],
                this._object._outlineColor[1],
                this._object._outlineColor[2]
              ),
              width: strokeThickness,
              join: 'round',
              // Prevent spikey outlines by adding a miter limit
              miterLimit: 3,
            }
          : { width: 0 };
      style.dropShadow = this._object._shadow
        ? {
            color: gdjs.rgbToHexNumber(
              this._object._shadowColor[0],
              this._object._shadowColor[1],
              this._object._shadowColor[2]
            ),
            alpha: this._object._shadowOpacity / 255,
            blur: this._object._shadowBlur,
            angle: gdjs.toRad(this._object._shadowAngle),
            distance: this._object._shadowDistance,
          }
        : false;
      const extraPaddingForShadow = this._object._shadow
        ? this._object._shadowDistance + this._object._shadowBlur
        : 0;
      style.padding = Math.ceil(this._object._padding + extraPaddingForShadow);
      style.lineHeight = this._object._lineHeight;

      this._areDimensionsDirty = true;
      this._requestPositionUpdate();
    }

    updatePosition(): void {
      this._requestPositionUpdate();
      if (!this._isVisibleInHierarchy() || this._text.didViewUpdate) {
        return;
      }
      this._applyPosition();
    }

    private _measureTextDimensions(): { width: float; height: float } {
      if (this._areDimensionsDirty) {
        const localBounds = this._text.getLocalBounds();
        this._cachedTextWidth = localBounds.width;
        this._cachedTextHeight = localBounds.height;
        this._areDimensionsDirty = false;
      }
      return {
        width: this._cachedTextWidth,
        height: this._cachedTextHeight,
      };
    }

    private _applyPosition(): void {
      const dimensions = this._measureTextDimensions();
      const textWidth = Math.abs(this._positionScaleX) * dimensions.width;
      const textHeight = Math.abs(this._positionScaleY) * dimensions.height;
      if (this._object.isWrapping() && textWidth !== 0) {
        const alignmentX =
          this._object._textAlign === 'right'
            ? 1
            : this._object._textAlign === 'center'
              ? 0.5
              : 0;

        const width = this._object.getWrappingWidth();

        // A vector from the custom size center to the renderer center.
        const centerToCenterX = (width - textWidth) * (alignmentX - 0.5);

        this._text.position.x = this._object.x + width / 2;
        this._text.anchor.x = 0.5 - centerToCenterX / textWidth;
      } else {
        this._text.position.x = this._object.x + textWidth / 2;
        this._text.anchor.x = 0.5;
      }

      const alignmentY =
        this._object._verticalTextAlignment === 'bottom'
          ? 1
          : this._object._verticalTextAlignment === 'center'
            ? 0.5
            : 0;
      this._text.position.y = this._object.y + textHeight * (0.5 - alignmentY);
      this._text.anchor.y = 0.5;
      this._isPositionDirty = false;
    }

    updateAngle(): void {
      this._text.rotation = gdjs.toRad(this._object.angle);
    }

    updateOpacity(): void {
      this._text.alpha = this._object.opacity / 255;
    }

    updateString(): void {
      this._text.text =
        this._object._str.length === 0 ? ' ' : this._object._str;
      this._areDimensionsDirty = true;
      this._requestPositionUpdate();
    }

    getWidth(): float {
      return (
        Math.abs(this._text.scale.x) * this._measureTextDimensions().width
      );
    }

    getHeight(): float {
      return (
        Math.abs(this._text.scale.y) * this._measureTextDimensions().height
      );
    }

    _getColorHex() {
      return gdjs.rgbToHexNumber(
        this._object._color[0],
        this._object._color[1],
        this._object._color[2]
      );
    }

    _getGradientHex() {
      const gradient: Array<string> = [];
      for (
        let colorIndex = 0;
        colorIndex < this._object._gradient.length;
        colorIndex++
      ) {
        gradient.push(
          '#' +
            gdjs.rgbToHex(
              this._object._gradient[colorIndex][0],
              this._object._gradient[colorIndex][1],
              this._object._gradient[colorIndex][2]
            )
        );
      }
      return gradient;
    }

    /**
     * Get x-scale of the text.
     */
    getScaleX(): float {
      return this._text.scale.x;
    }

    /**
     * Get y-scale of the text.
     */
    getScaleY(): float {
      return this._text.scale.y;
    }

    /**
     * Set the text object scale.
     * @param newScale The new scale for the text object.
     */
    setScale(newScale: float): void {
      this._text.scale.x = newScale;
      this._text.scale.y = newScale;
    }

    /**
     * Set the text object x-scale.
     * @param newScale The new x-scale for the text object.
     */
    setScaleX(newScale: float): void {
      this._text.scale.x = newScale;
    }

    /**
     * Set the text object y-scale.
     * @param newScale The new y-scale for the text object.
     */
    setScaleY(newScale: float): void {
      this._text.scale.y = newScale;
    }

    destroy() {
      this._text.destroy(true);
    }
  }

  // Register the class to let the engine use it.
  /**
   * @category Renderers > Text
   */
  export const TextRuntimeObjectRenderer = TextRuntimeObjectPixiRenderer;
  /**
   * @category Renderers > Text
   */
  export type TextRuntimeObjectRenderer = TextRuntimeObjectPixiRenderer;
}
