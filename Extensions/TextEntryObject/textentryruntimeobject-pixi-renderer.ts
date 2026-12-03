namespace gdjs {
  class TextEntryRuntimeObjectPixiRenderer {
    _object: gdjs.TextEntryRuntimeObject;
    _pressHandler: (evt: KeyboardEvent) => boolean | undefined;
    _upHandler: (evt: KeyboardEvent) => boolean | undefined;
    _downHandler: (evt: KeyboardEvent) => boolean | undefined;

    constructor(runtimeObject: gdjs.TextEntryRuntimeObject) {
      this._object = runtimeObject;
      this._pressHandler = function (evt: KeyboardEvent) {
        if (!runtimeObject.isActivated()) {
          return;
        }
        evt = evt || (window.event as KeyboardEvent);
        const charCode = evt.which || evt.keyCode;
        const charTyped = String.fromCharCode(charCode);
        if (
          charTyped !== undefined &&
          //Skip some non displayable characters
          charCode !== 8
        ) {
          //On Firefox, backspace is considered as a character
          runtimeObject.setString(runtimeObject.getString() + charTyped);
        }
        if (evt.preventDefault) {
          evt.preventDefault();
        }
        return false;
      };
      this._upHandler = function (evt: KeyboardEvent) {
        if (!runtimeObject.isActivated()) {
          return;
        }
        evt = evt || (window.event as KeyboardEvent);
        const charCode = evt.which || evt.keyCode;
        if (charCode === 8) {
          //Backspace
          runtimeObject.setString(runtimeObject.getString().slice(0, -1));
        }
        if (evt.preventDefault) {
          evt.preventDefault();
        }
        return false;
      };
      this._downHandler = function (evt: KeyboardEvent) {
        evt = evt || (window.event as KeyboardEvent);
        const charCode = evt.which || evt.keyCode;

        //Prevent backspace from going to the previous page
        if (charCode === 8) {
          if (evt.preventDefault) {
            evt.preventDefault();
          }
          return false;
        }
        return undefined;
      };
      document.addEventListener('keypress', this._pressHandler);
      document.addEventListener('keyup', this._upHandler);
      document.addEventListener('keydown', this._downHandler);
    }

    onDestroy() {
      document.removeEventListener('keypress', this._pressHandler);
      document.removeEventListener('keyup', this._upHandler);
      document.removeEventListener('keydown', this._downHandler);
    }

    updateString(): void {
      //Nothing to do.
    }

    activate(enable: boolean) {
      //Nothing to do.
    }
  }

  /**
   * @category Renderers > Text Entry
   * @deprecated
   */
  export const TextEntryRuntimeObjectRenderer =
    TextEntryRuntimeObjectPixiRenderer;
  /**
   * @category Renderers > Text Entry
   * @deprecated
   */
  export type TextEntryRuntimeObjectRenderer =
    TextEntryRuntimeObjectPixiRenderer;
}
