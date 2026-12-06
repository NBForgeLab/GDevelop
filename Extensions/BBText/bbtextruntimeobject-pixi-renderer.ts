namespace gdjs {
  const logger = new gdjs.Logger('BBText renderer');

  const parseBBCode = (
    bbcode: string
  ): { text: string; tagStyles: Record<string, PIXI.TextStyleOptions> } => {
    const tagStyles: Record<string, PIXI.TextStyleOptions> = {};
    if (!bbcode || !bbcode.includes('[')) {
      return { text: bbcode, tagStyles };
    }
    const tagRegex =
      /\[(\/?)(b|i|color|size|font|outline|shadow|spacing)(?:=([^\]]*))?\]/gi;
    let result = '';
    let lastIndex = 0;
    let tagCounter = 0;
    const openStack: Array<{ bbTag: string; pixiTag: string }> = [];
    let match: RegExpExecArray | null;

    while ((match = tagRegex.exec(bbcode)) !== null) {
      result += bbcode.slice(lastIndex, match.index);
      lastIndex = tagRegex.lastIndex;
      const isClosing = match[1] === '/';
      const bbTag = match[2].toLowerCase();
      const rawAttr = match[3] ? match[3].trim() : '';

      if (isClosing) {
        let foundIdx = -1;
        for (let i = openStack.length - 1; i >= 0; i--) {
          if (openStack[i].bbTag === bbTag) {
            foundIdx = i;
            break;
          }
        }
        if (foundIdx !== -1) {
          while (openStack.length > foundIdx) {
            const popped = openStack.pop()!;
            result += `</${popped.pixiTag}>`;
          }
        }
        continue;
      }

      let styleOverride: PIXI.TextStyleOptions = {};
      if (bbTag === 'b') {
        styleOverride = { fontWeight: 'bold' };
      } else if (bbTag === 'i') {
        styleOverride = { fontStyle: 'italic' };
      } else if (bbTag === 'color' && rawAttr) {
        const cleanColor = rawAttr.replace(/^['"]|['"]$/g, '');
        try {
          PIXI.Color.shared.setValue(cleanColor);
          styleOverride = { fill: cleanColor };
        } catch (error) {
          logger.warn(
            'Error parsing BBText color (invalid color "' +
              cleanColor +
              '"): ' +
              error
          );
        }
      } else if (bbTag === 'size' && rawAttr) {
        const parsedSize = parseFloat(rawAttr);
        if (!isNaN(parsedSize) && isFinite(parsedSize) && parsedSize > 0) {
          styleOverride = { fontSize: parsedSize };
        }
      } else if (bbTag === 'font' && rawAttr) {
        const cleanFont = rawAttr.replace(/^['"]|['"]$/g, '');
        if (cleanFont) {
          styleOverride = { fontFamily: cleanFont };
        }
      } else if (bbTag === 'outline' && rawAttr) {
        const parts = rawAttr.split(',').map((s) => s.trim());
        const cleanColor = parts[0].replace(/^['"]|['"]$/g, '');
        const width = parts[1] ? parseFloat(parts[1]) : 2;
        try {
          PIXI.Color.shared.setValue(cleanColor);
          styleOverride = {
            stroke: {
              color: cleanColor,
              width: !isNaN(width) && width > 0 ? width : 2,
              join: 'round',
            },
          };
        } catch (error) {
          logger.warn('Error parsing BBText outline color: ' + error);
        }
      } else if (bbTag === 'shadow' && rawAttr) {
        const parts = rawAttr.split(',').map((s) => s.trim());
        const cleanColor = parts[0].replace(/^['"]|['"]$/g, '');
        try {
          PIXI.Color.shared.setValue(cleanColor);
          styleOverride = {
            dropShadow: {
              color: cleanColor,
              distance: parts[1] ? parseFloat(parts[1]) || 4 : 4,
              blur: parts[2] ? parseFloat(parts[2]) || 0 : 0,
              alpha: 1,
              angle: Math.PI / 4,
            },
          };
        } catch (error) {
          logger.warn('Error parsing BBText shadow color: ' + error);
        }
      } else if (bbTag === 'spacing' && rawAttr) {
        const spacing = parseFloat(rawAttr);
        if (!isNaN(spacing) && isFinite(spacing)) {
          styleOverride = { letterSpacing: spacing };
        }
      }

      const pixiTag = `gd_bb_${tagCounter++}`;
      tagStyles[pixiTag] = styleOverride;
      openStack.push({ bbTag, pixiTag });
      result += `<${pixiTag}>`;
    }
    result += bbcode.slice(lastIndex);
    while (openStack.length > 0) {
      const popped = openStack.pop()!;
      result += `</${popped.pixiTag}>`;
    }
    return { text: result, tagStyles };
  };

  /**
   * The PIXI.js renderer for the BBCode Text runtime object.
   * @category Renderers > BBText
   */
  export class BBTextRuntimeObjectPixiRenderer {
    _object: gdjs.BBTextRuntimeObject;
    _pixiObject: PIXI.Text;

    /**
     * @param runtimeObject The object to render
     * @param instanceContainer The gdjs.RuntimeInstanceContainer in which the object is
     */
    constructor(
      runtimeObject: gdjs.BBTextRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      this._object = runtimeObject;

      const parsed = parseBBCode(runtimeObject._text);
      this._pixiObject = new PIXI.Text({
        text: parsed.text,
        style: {
          fontFamily: instanceContainer
            .getGame()
            .getFontManager()
            .getFontFamily(runtimeObject._fontFamily),
          fontSize: runtimeObject._fontSize,
          fill: gdjs.rgbToHexNumber(
            runtimeObject._color[0],
            runtimeObject._color[1],
            runtimeObject._color[2]
          ),
          wordWrap: runtimeObject._wrapping,
          wordWrapWidth: runtimeObject._wrappingWidth,
          align: runtimeObject._textAlign as PIXI.TextStyleAlign | undefined,
          tagStyles:
            Object.keys(parsed.tagStyles).length > 0
              ? parsed.tagStyles
              : undefined,
        },
      });

      instanceContainer
        .getLayer('')
        .getRenderer()
        .addRendererObject(this._pixiObject, runtimeObject.getZOrder());

      this.updateAlignment();
      this.updateText();
      this.updatePosition();
      this.updateAngle();
      this.updateOpacity();
    }

    getRendererObject() {
      return this._pixiObject;
    }

    updateWordWrap(): void {
      this._pixiObject.style.wordWrap = this._object._wrapping;
      this.updatePosition();
    }

    updateWrappingWidth(): void {
      this._pixiObject.style.wordWrapWidth = this._object._wrappingWidth;
      this.updatePosition();
    }

    updateText(): void {
      const parsed = parseBBCode(this._object._text);
      this._pixiObject.style.tagStyles =
        Object.keys(parsed.tagStyles).length > 0 ? parsed.tagStyles : undefined;
      this._pixiObject.text = parsed.text;
      this.updatePosition();
    }

    updateColor(): void {
      this._pixiObject.style.fill = gdjs.rgbToHexNumber(
        this._object._color[0],
        this._object._color[1],
        this._object._color[2]
      );
    }

    updateAlignment(): void {
      this._pixiObject.style.align = this._object
        ._textAlign as PIXI.TextStyleAlign;
    }

    updateFontFamily(): void {
      this._pixiObject.style.fontFamily = this._object
        .getInstanceContainer()
        .getGame()
        .getFontManager()
        .getFontFamily(this._object._fontFamily);
    }

    updateFontSize(): void {
      this._pixiObject.style.fontSize = this._object._fontSize;
    }

    updatePosition(): void {
      if (this._object.isWrapping() && this._pixiObject.width !== 0) {
        const alignmentX =
          this._object._textAlign === 'right'
            ? 1
            : this._object._textAlign === 'center'
              ? 0.5
              : 0;

        const width = this._object.getWrappingWidth();

        // A vector from the custom size center to the renderer center.
        const centerToCenterX =
          (width - this._pixiObject.width) * (alignmentX - 0.5);

        this._pixiObject.position.x = this._object.x + width / 2;
        this._pixiObject.anchor.x =
          0.5 - centerToCenterX / this._pixiObject.width;
      } else {
        this._pixiObject.position.x =
          this._object.x + this._pixiObject.width / 2;
        this._pixiObject.anchor.x = 0.5;
      }

      const alignmentY =
        this._object._verticalTextAlignment === 'bottom'
          ? 1
          : this._object._verticalTextAlignment === 'center'
            ? 0.5
            : 0;
      this._pixiObject.position.y =
        this._object.y + this._pixiObject.height * (0.5 - alignmentY);
      this._pixiObject.anchor.y = 0.5;
    }

    updateAngle(): void {
      this._pixiObject.rotation = gdjs.toRad(this._object.angle);
    }

    updateOpacity(): void {
      this._pixiObject.alpha = this._object._opacity / 255;
    }

    getWidth(): float {
      return this._pixiObject.width;
    }

    getHeight(): float {
      return this._pixiObject.height;
    }

    destroy(): void {
      this._pixiObject.destroy(true);
    }
  }

  /**
   * @category Renderers > BBText
   */
  export const BBTextRuntimeObjectRenderer = BBTextRuntimeObjectPixiRenderer;
  /**
   * @category Renderers > BBText
   */
  export type BBTextRuntimeObjectRenderer = BBTextRuntimeObjectPixiRenderer;
}
