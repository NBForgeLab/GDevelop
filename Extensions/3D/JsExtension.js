//@ts-check
/// <reference path="../JsExtensionTypes.d.ts" />
/**
 * This is a declaration of an extension for GDevelop 5.
 *
 * ℹ️ Changes in this file are watched and automatically imported if the editor
 * is running. You can also manually run `node import-GDJS-Runtime.js` (in newIDE/app/scripts).
 *
 * The file must be named "JsExtension.js", otherwise GDevelop won't load it.
 * ⚠️ If you make a change and the extension is not loaded, open the developer console
 * and search for any errors.
 *
 * More information on https://github.com/4ian/GDevelop/blob/master/newIDE/README-extensions.md
 */

/** @type {ExtensionModule} */
module.exports = {
  createExtension: function (_, gd) {
    const extension = new gd.PlatformExtension();
    extension
      .setExtensionInformation(
        'Scene3D',
        _('3D'),
        _(
          'Support for 3D in GDevelop: this provides 3D objects and the common features for all 3D objects.'
        ),
        'Florian Rival',
        'MIT'
      )
      .setShortDescription(
        '3D objects (box, model), 3D camera, Z position/rotation/size. Base 3D capability for all objects.'
      )
      .setDimension('3D')
      .setCategory('General');
    extension
      .addInstructionOrExpressionGroupMetadata(_('3D'))
      .setIcon('res/conditions/3d_box.svg');

    {
      const base3D = extension
        .addBehavior(
          'Base3DBehavior',
          _('3D capability'),
          'Object3D',
          _(
            'Common features for all 3D objects: position in 3D space (including the Z axis, in addition to X and Y), size (including depth, in addition to width and height), rotation (on X and Y axis, in addition to the Z axis), scale (including Z axis, in addition to X and Y), flipping (on Z axis, in addition to horizontal (Y)/vertical (X) flipping).'
          ),
          '',
          'res/conditions/3d_box.svg',
          'Base3DBehavior',
          new gd.Behavior(),
          new gd.BehaviorsSharedData()
        )
        .setHidden()
        .setIncludeFile('Extensions/3D/Base3DBehavior.js');

      base3D
        .addExpressionAndConditionAndAction(
          'number',
          'Z',
          _('Z (elevation)'),
          _('the Z position (the "elevation")'),
          _('the Z position'),
          _('Position'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
        .setFunctionName('setZ')
        .setGetter('getZ');

      base3D
        .addExpressionAndConditionAndAction(
          'number',
          'CenterZ',
          _('Center Z position'),
          _('the Z position of the center of rotation'),
          _('the Z position of the center'),
          _('Position ❯ Center'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
        .setFunctionName('setCenterZInScene')
        .setGetter('getCenterZInScene');

      base3D
        .addExpressionAndConditionAndAction(
          'number',
          'Depth',
          _('Depth (size on Z axis)'),
          _('the depth (size on Z axis)'),
          _('the depth'),
          _('Size'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
        .setFunctionName('setDepth')
        .setGetter('getDepth');

      base3D
        .addExpressionAndConditionAndAction(
          'number',
          'ScaleZ',
          _('Scale on Z axis'),
          _('the scale on Z axis of an object (default scale is 1)'),
          _('the scale on Z axis scale'),
          _('Size'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .useStandardParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Scale (1 by default)')
          )
        )
        .markAsAdvanced()
        .setFunctionName('setScaleZ')
        .setGetter('getScaleZ');

      base3D
        .addScopedAction(
          'FlipZ',
          _('Flip the object on Z'),
          _('Flip the object on Z axis'),
          _('Flip on Z axis _PARAM0_: _PARAM2_'),
          _('Effects'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .addParameter('yesorno', _('Activate flipping'))
        .markAsSimple()
        .setFunctionName('flipZ');

      base3D
        .addScopedCondition(
          'FlippedZ',
          _('Flipped on Z'),
          _('Check if the object is flipped on Z axis'),
          _('_PARAM0_ is flipped on Z axis'),
          _('Effects'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('isFlippedZ');

      base3D
        .addExpressionAndConditionAndAction(
          'number',
          'RotationX',
          _('Rotation on X axis'),
          _('the rotation on X axis'),
          _('the rotation on X axis'),
          _('Angle'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .useStandardParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Angle (in degrees)')
          )
        )
        .setFunctionName('setRotationX')
        .setGetter('getRotationX');

      base3D
        .addExpressionAndConditionAndAction(
          'number',
          'RotationY',
          _('Rotation on Y axis'),
          _('the rotation on Y axis'),
          _('the rotation on Y axis'),
          _('Angle'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .useStandardParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Angle (in degrees)')
          )
        )
        .setFunctionName('setRotationY')
        .setGetter('getRotationY');

      base3D
        .addScopedAction(
          'TurnAroundX',
          _('Turn around X axis'),
          _(
            "Turn the object around X axis. This axis doesn't move with the object rotation."
          ),
          _('Turn _PARAM0_ from _PARAM2_° around X axis'),
          _('Angle'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .addParameter('number', _('Angle to add (in degrees)'), '', false)
        .markAsAdvanced()
        .setFunctionName('turnAroundX');

      base3D
        .addScopedAction(
          'TurnAroundY',
          _('Turn around Y axis'),
          _(
            "Turn the object around Y axis. This axis doesn't move with the object rotation."
          ),
          _('Turn _PARAM0_ from _PARAM2_° around Y axis'),
          _('Angle'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .addParameter('number', _('Angle to add (in degrees)'), '', false)
        .markAsAdvanced()
        .setFunctionName('turnAroundY');

      base3D
        .addScopedAction(
          'TurnAroundZ',
          _('Turn around Z axis'),
          _(
            "Turn the object around Z axis. This axis doesn't move with the object rotation."
          ),
          _('Turn _PARAM0_ from _PARAM2_° around Z axis'),
          _('Angle'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .addParameter('number', _('Angle to add (in degrees)'), '', false)
        .markAsAdvanced()
        .setFunctionName('turnAroundZ');

      base3D
        .addExpression(
          'DistanceToPosition3D',
          _('Distance between an object and a position (3D)'),
          _(
            'Return the distance between the center of the object and a position, on the X, Y and Z axes. To ignore Z, use ‘Distance between an object and a position (2D)’.'
          ),
          _('Position'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .addParameter('number', _('X position'), '', false)
        .addParameter('number', _('Y position'), '', false)
        .addParameter('number', _('Z position'), '', false)
        .setFunctionName('getDistanceToPosition3D');

      base3D
        .addExpression(
          'Distance3D',
          _('Distance between two objects (3D)'),
          _(
            'Return the distance between the centers of the object and another object, on the X, Y and Z axes (a 2D object is at a Z of 0). To ignore Z, use ‘Distance between two objects (2D)’.'
          ),
          _('Position'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .addParameter('objectPtr', _('Other object'), '', false)
        .setFunctionName('getDistanceToObject3D');

      base3D
        .addExpression(
          'ForwardX',
          _('Forward vector X component'),
          _('Return the object forward vector X component.'),
          _('Object basis'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('getForwardX');

      base3D
        .addExpression(
          'ForwardY',
          _('Forward vector Y component'),
          _('Return the object forward vector Y component.'),
          _('Object basis'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('getForwardY');

      base3D
        .addExpression(
          'ForwardZ',
          _('Forward vector Z component'),
          _('Return the object forward vector Z component.'),
          _('Object basis'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('getForwardZ');

      base3D
        .addExpression(
          'UpX',
          _('Up vector X component'),
          _('Return the object up vector X component.'),
          _('Object basis'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('getUpX');

      base3D
        .addExpression(
          'UpY',
          _('Up vector Y component'),
          _('Return the object up vector Y component.'),
          _('Object basis'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('getUpY');

      base3D
        .addExpression(
          'UpZ',
          _('Up vector Z component'),
          _('Return the object up vector Z component.'),
          _('Object basis'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('getUpZ');

      base3D
        .addExpression(
          'RightX',
          _('Right vector X component'),
          _('Return the object right vector X component.'),
          _('Object basis'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('getRightX');

      base3D
        .addExpression(
          'RightY',
          _('Right vector Y component'),
          _('Return the object right vector Y component.'),
          _('Object basis'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('getRightY');

      base3D
        .addExpression(
          'RightZ',
          _('Right vector Z component'),
          _('Return the object right vector Z component.'),
          _('Object basis'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D object'), '', false)
        .addParameter('behavior', _('Behavior'), 'Base3DBehavior')
        .setFunctionName('getRightZ');
    }

    {
      const object = extension
        .addObject(
          'Model3DObject',
          _('3D Model'),
          _('An animated 3D model, useful for most elements of a 3D game.'),
          'JsPlatform/Extensions/3d_model.svg',
          new gd.Model3DObjectConfiguration()
        )
        .setCategory('General')
        .setHelpPath('/objects/3d-model')
        // Effects are unsupported because the object is not rendered with PIXI.
        .addDefaultBehavior('ResizableCapability::ResizableBehavior')
        .addDefaultBehavior('ScalableCapability::ScalableBehavior')
        .addDefaultBehavior('FlippableCapability::FlippableBehavior')
        .addDefaultBehavior('AnimatableCapability::AnimatableBehavior')
        .addDefaultBehavior('Scene3D::Base3DBehavior')
        .markAsRenderedIn3D()
        .setIncludeFile('Extensions/3D/A_RuntimeObject3D.js')
        .addIncludeFile('Extensions/3D/A_RuntimeObject3DRenderer.js')
        .addIncludeFile('Extensions/3D/Model3DRuntimeObject.js')
        .addIncludeFile('Extensions/3D/Model3DRuntimeObject3DRenderer.js');

      // Properties expressions/conditions/actions:

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'Z',
          _('Z (elevation)'),
          _('the Z position (the "elevation")'),
          _('the Z position'),
          _('Position'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
        .setHidden()
        .setFunctionName('setZ')
        .setGetter('getZ');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'Depth',
          _('Depth (size on Z axis)'),
          _('the depth (size on Z axis)'),
          _('the depth'),
          _('Size'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
        .setHidden()
        .setFunctionName('setDepth')
        .setGetter('getDepth');

      // Deprecated
      object
        .addScopedAction(
          'SetWidth',
          _('Width'),
          _('Change the width of an object.'),
          _('the width'),
          _('Size'),
          'res/actions/scaleWidth24_black.png',
          'res/actions/scaleWidth_black.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardOperatorParameters(
          'number',
          gd.ParameterOptions.makeNewOptions()
        )
        .setHidden()
        .markAsAdvanced()
        .setFunctionName('setWidth')
        .setGetter('getWidth');

      // Deprecated
      object
        .addScopedCondition(
          'Width',
          _('Width'),
          _('Compare the width of an object.'),
          _('the width'),
          _('Size'),
          'res/actions/scaleWidth24_black.png',
          'res/actions/scaleWidth_black.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardRelationalOperatorParameters(
          'number',
          gd.ParameterOptions.makeNewOptions()
        )
        .setHidden()
        .markAsAdvanced()
        .setFunctionName('getWidth');

      // Deprecated
      object
        .addScopedAction(
          'SetHeight',
          _('Height'),
          _('Change the height of an object.'),
          _('the height'),
          _('Size'),
          'res/actions/scaleHeight24_black.png',
          'res/actions/scaleHeight_black.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardOperatorParameters(
          'number',
          gd.ParameterOptions.makeNewOptions()
        )
        .setHidden()
        .markAsAdvanced()
        .setFunctionName('setHeight')
        .setGetter('getHeight');

      // Deprecated
      object
        .addScopedCondition(
          'Height',
          _('Height'),
          _('Compare the height of an object.'),
          _('the height'),
          _('Size'),
          'res/actions/scaleHeight24_black.png',
          'res/actions/scaleHeight_black.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardRelationalOperatorParameters(
          'number',
          gd.ParameterOptions.makeNewOptions()
        )
        .setHidden()
        .markAsAdvanced()
        .setFunctionName('getHeight');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'Height',
          _('Height'),
          _('the height'),
          _('the height'),
          _('Size'),
          'res/actions/scaleHeight24_black.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
        .setHidden()
        .setFunctionName('setHeight')
        .setGetter('getHeight');

      // Deprecated
      object
        .addScopedAction(
          'Scale',
          _('Scale'),
          _('Modify the scale of the specified object.'),
          _('the scale'),
          _('Size'),
          'res/actions/scale24_black.png',
          'res/actions/scale_black.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardOperatorParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Scale (1 by default)')
          )
        )
        .setHidden()
        .markAsAdvanced()
        .setFunctionName('setScale')
        .setGetter('getScale');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'ScaleX',
          _('Scale on X axis'),
          _("the width's scale of an object"),
          _("the width's scale"),
          _('Size'),
          'res/actions/scaleWidth24_black.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Scale (1 by default)')
          )
        )
        .setHidden()
        .markAsAdvanced()
        .setFunctionName('setScaleX')
        .setGetter('getScaleX');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'ScaleY',
          _('Scale on Y axis'),
          _("the height's scale of an object"),
          _("the height's scale"),
          _('Size'),
          'res/actions/scaleHeight24_black.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Scale (1 by default)')
          )
        )
        .setHidden()
        .markAsAdvanced()
        .setFunctionName('setScaleY')
        .setGetter('getScaleY');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'ScaleZ',
          _('Scale on Z axis'),
          _("the depth's scale of an object"),
          _("the depth's scale"),
          _('Size'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Scale (1 by default)')
          )
        )
        .markAsAdvanced()
        .setHidden()
        .setFunctionName('setScaleZ')
        .setGetter('getScaleZ');

      // Deprecated
      object
        .addScopedAction(
          'FlipX',
          _('Flip the object horizontally'),
          _('Flip the object horizontally'),
          _('Flip horizontally _PARAM0_: _PARAM1_'),
          _('Effects'),
          'res/actions/flipX24.png',
          'res/actions/flipX.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .addParameter('yesorno', _('Activate flipping'))
        .setHidden()
        .markAsSimple()
        .setFunctionName('flipX');

      // Deprecated
      object
        .addScopedAction(
          'FlipY',
          _('Flip the object vertically'),
          _('Flip the object vertically'),
          _('Flip vertically _PARAM0_: _PARAM1_'),
          _('Effects'),
          'res/actions/flipY24.png',
          'res/actions/flipY.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .addParameter('yesorno', _('Activate flipping'))
        .setHidden()
        .markAsSimple()
        .setFunctionName('flipY');

      // Deprecated
      object
        .addScopedAction(
          'FlipZ',
          _('Flip the object on Z'),
          _('Flip the object on Z axis'),
          _('Flip on Z axis _PARAM0_: _PARAM1_'),
          _('Effects'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .addParameter('yesorno', _('Activate flipping'))
        .markAsSimple()
        .setHidden()
        .setFunctionName('flipZ');

      // Deprecated
      object
        .addScopedCondition(
          'FlippedX',
          _('Horizontally flipped'),
          _('Check if the object is horizontally flipped'),
          _('_PARAM0_ is horizontally flipped'),
          _('Effects'),
          'res/actions/flipX24.png',
          'res/actions/flipX.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .setHidden()
        .setFunctionName('isFlippedX');

      // Deprecated
      object
        .addScopedCondition(
          'FlippedY',
          _('Vertically flipped'),
          _('Check if the object is vertically flipped'),
          _('_PARAM0_ is vertically flipped'),
          _('Effects'),
          'res/actions/flipY24.png',
          'res/actions/flipY.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .setHidden()
        .setFunctionName('isFlippedY');

      // Deprecated
      object
        .addScopedCondition(
          'FlippedZ',
          _('Flipped on Z'),
          _('Check if the object is flipped on Z axis'),
          _('_PARAM0_ is flipped on Z axis'),
          _('Effects'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .setHidden()
        .setFunctionName('isFlippedZ');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'RotationX',
          _('Rotation on X axis'),
          _('the rotation on X axis'),
          _('the rotation on X axis'),
          _('Angle'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Angle (in degrees)')
          )
        )
        .setHidden()
        .setFunctionName('setRotationX')
        .setGetter('getRotationX');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'RotationY',
          _('Rotation on Y axis'),
          _('the rotation on Y axis'),
          _('the rotation on Y axis'),
          _('Angle'),
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Angle (in degrees)')
          )
        )
        .setHidden()
        .setFunctionName('setRotationY')
        .setGetter('getRotationY');

      // Deprecated
      object
        .addScopedAction(
          'TurnAroundX',
          _('Turn around X axis'),
          _(
            "Turn the object around X axis. This axis doesn't move with the object rotation."
          ),
          _('Turn _PARAM0_ from _PARAM1_° around X axis'),
          _('Angle'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .addParameter('number', _('Angle to add (in degrees)'), '', false)
        .markAsAdvanced()
        .setHidden()
        .setFunctionName('turnAroundX');

      // Deprecated
      object
        .addScopedAction(
          'TurnAroundY',
          _('Turn around Y axis'),
          _(
            "Turn the object around Y axis. This axis doesn't move with the object rotation."
          ),
          _('Turn _PARAM0_ from _PARAM1_° around Y axis'),
          _('Angle'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .addParameter('number', _('Angle to add (in degrees)'), '', false)
        .markAsAdvanced()
        .setHidden()
        .setFunctionName('turnAroundY');

      // Deprecated
      object
        .addScopedAction(
          'TurnAroundZ',
          _('Turn around Z axis'),
          _(
            "Turn the object around Z axis. This axis doesn't move with the object rotation."
          ),
          _('Turn _PARAM0_ from _PARAM1_° around Z axis'),
          _('Angle'),
          'res/conditions/3d_box.svg',
          'res/conditions/3d_box.svg'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .addParameter('number', _('Angle to add (in degrees)'), '', false)
        .markAsAdvanced()
        .setHidden()
        .setFunctionName('turnAroundZ');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'Animation',
          _('Animation (by number)'),
          _(
            'the number of the animation played by the object (the number from the animations list)'
          ),
          _('the number of the animation'),
          _('Animations and images'),
          'res/actions/animation24.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
        .markAsSimple()
        .setHidden()
        .setFunctionName('setAnimationIndex')
        .setGetter('getAnimationIndex');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'string',
          'AnimationName',
          _('Animation (by name)'),
          _('the animation played by the object'),
          _('the animation'),
          _('Animations and images'),
          'res/actions/animation24.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters(
          'objectAnimationName',
          gd.ParameterOptions.makeNewOptions().setDescription(
            _('Animation name')
          )
        )
        .markAsAdvanced()
        .setHidden()
        .setFunctionName('setAnimationName')
        .setGetter('getAnimationName');

      // Deprecated
      object
        .addAction(
          'PauseAnimation',
          _('Pause the animation'),
          _('Pause the animation of the object'),
          _('Pause the animation of _PARAM0_'),
          _('Animations and images'),
          'res/actions/animation24.png',
          'res/actions/animation.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .markAsSimple()
        .setHidden()
        .setFunctionName('pauseAnimation');

      // Deprecated
      object
        .addAction(
          'ResumeAnimation',
          _('Resume the animation'),
          _('Resume the animation of the object'),
          _('Resume the animation of _PARAM0_'),
          _('Animations and images'),
          'res/actions/animation24.png',
          'res/actions/animation.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .markAsSimple()
        .setHidden()
        .setFunctionName('resumeAnimation');

      // Deprecated
      object
        .addExpressionAndConditionAndAction(
          'number',
          'AnimationSpeedScale',
          _('Animation speed scale'),
          _(
            'the animation speed scale (1 = the default speed, >1 = faster and <1 = slower)'
          ),
          _('the animation speed scale'),
          _('Animations and images'),
          'res/actions/animation24.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .useStandardParameters(
          'number',
          gd.ParameterOptions.makeNewOptions().setDescription(_('Speed scale'))
        )
        .markAsSimple()
        .setHidden()
        .setFunctionName('setAnimationSpeedScale')
        .setGetter('getAnimationSpeedScale');

      // Deprecated
      object
        .addCondition(
          'IsAnimationPaused',
          _('Animation paused'),
          _('Check if the animation of an object is paused.'),
          _('The animation of _PARAM0_ is paused'),
          _('Animations and images'),
          'res/conditions/animation24.png',
          'res/conditions/animation.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .markAsSimple()
        .setHidden()
        .setFunctionName('isAnimationPaused');

      // Deprecated
      object
        .addCondition(
          'HasAnimationEnded',
          _('Animation finished'),
          _(
            'Check if the animation being played by the Sprite object is finished.'
          ),
          _('The animation of _PARAM0_ is finished'),
          _('Animations and images'),
          'res/conditions/animation24.png',
          'res/conditions/animation.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .markAsSimple()
        .setHidden()
        .setFunctionName('hasAnimationEnded');

      object
        .addScopedAction(
          'SetCrossfadeDuration',
          _('Set crossfade duration'),
          _('Set the crossfade duration when switching to a new animation.'),
          _('Set crossfade duration of _PARAM0_ to _PARAM1_ seconds'),
          _('Animations and images'),
          'res/conditions/animation24.png',
          'res/conditions/animation.png'
        )
        .addParameter('object', _('3D model'), 'Model3DObject', false)
        .addParameter('number', _('Crossfade duration (in seconds)'), '', false)
        .setFunctionName('setCrossfadeDuration');
    }

    const Cube3DObject = new gd.ObjectJsImplementation();
    Cube3DObject.updateProperty = function (propertyName, newValue) {
      const objectContent = this.content;
      if (
        propertyName === 'width' ||
        propertyName === 'height' ||
        propertyName === 'depth'
      ) {
        objectContent[propertyName] = parseFloat(newValue);
        return true;
      }
      if (propertyName === 'tileScale') {
        const newTileScale = parseFloat(newValue);
        objectContent.tileScale =
          isNaN(newTileScale) || newTileScale <= 0 ? 1 : newTileScale;
        return true;
      }
      if (propertyName === 'facesOrientation') {
        const normalizedValue = newValue.toUpperCase();
        if (normalizedValue === 'Y' || normalizedValue === 'Z') {
          objectContent.facesOrientation = normalizedValue;
          return true;
        }
        return false;
      }
      if (propertyName === 'backFaceUpThroughWhichAxisRotation') {
        const normalizedValue = newValue.toUpperCase();
        if (normalizedValue === 'X' || normalizedValue === 'Y') {
          objectContent.backFaceUpThroughWhichAxisRotation = normalizedValue;
          return true;
        }
        return false;
      }
      if (propertyName === 'materialType') {
        const normalizedValue = newValue.toLowerCase();
        if (normalizedValue === 'basic') {
          objectContent.materialType = 'Basic';
          return true;
        }
        if (normalizedValue === 'standardwithoutmetalness') {
          objectContent.materialType = 'StandardWithoutMetalness';
          return true;
        }
        return false;
      }
      if (
        propertyName === 'frontFaceResourceName' ||
        propertyName === 'backFaceResourceName' ||
        propertyName === 'leftFaceResourceName' ||
        propertyName === 'rightFaceResourceName' ||
        propertyName === 'topFaceResourceName' ||
        propertyName === 'bottomFaceResourceName' ||
        propertyName === 'tint'
      ) {
        objectContent[propertyName] = newValue;
        return true;
      }
      if (
        propertyName === 'frontFaceVisible' ||
        propertyName === 'backFaceVisible' ||
        propertyName === 'leftFaceVisible' ||
        propertyName === 'rightFaceVisible' ||
        propertyName === 'topFaceVisible' ||
        propertyName === 'bottomFaceVisible' ||
        propertyName === 'frontFaceResourceRepeat' ||
        propertyName === 'backFaceResourceRepeat' ||
        propertyName === 'leftFaceResourceRepeat' ||
        propertyName === 'rightFaceResourceRepeat' ||
        propertyName === 'topFaceResourceRepeat' ||
        propertyName === 'bottomFaceResourceRepeat' ||
        propertyName === 'enableTextureTransparency' ||
        propertyName === 'isCastingShadow' ||
        propertyName === 'isReceivingShadow'
      ) {
        objectContent[propertyName] = newValue === '1';
        return true;
      }

      return false;
    };
    Cube3DObject.getProperties = function () {
      const objectProperties = new gd.MapStringPropertyDescriptor();
      const objectContent = this.content;
      const facesGroup = _('Textures') + ' > ' + _('Faces');
      const tilingGroup = _('Textures') + ' > ' + _('Tiling');

      objectProperties
        .getOrCreate('enableTextureTransparency')
        .setValue(objectContent.enableTextureTransparency ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Enable texture transparency'))
        .setDescription(
          _(
            'Enabling texture transparency has an impact on rendering performance.'
          )
        )
        .setGroup(_('Textures'));

      objectProperties
        .getOrCreate('facesOrientation')
        .setValue(objectContent.facesOrientation || 'Y')
        .setType('choice')
        .addChoice('Y', 'Y')
        .addChoice('Z', 'Z')
        .setLabel(_('Faces orientation'))
        .setDescription(
          _(
            'The top of each image can touch the **top face** (Y) or the **front face** (Z).'
          )
        )
        .setGroup(_('Face orientation'))
        .setAdvanced(true);

      objectProperties
        .getOrCreate('width')
        .setValue((objectContent.width || 0).toString())
        .setType('number')
        .setLabel(_('Width'))
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setGroup(_('Default size'));

      objectProperties
        .getOrCreate('height')
        .setValue((objectContent.height || 0).toString())
        .setType('number')
        .setLabel(_('Height'))
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setGroup(_('Default size'));

      objectProperties
        .getOrCreate('depth')
        .setValue((objectContent.depth || 0).toString())
        .setType('number')
        .setLabel(_('Depth'))
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setGroup(_('Default size'));
      objectProperties
        .getOrCreate('tint')
        .setValue(objectContent.tint || '255;255;255')
        .setType('Color')
        .setLabel(_('Tint'))
        .setGroup(_('Textures'));

      objectProperties
        .getOrCreate('frontFaceResourceName')
        .setValue(objectContent.frontFaceResourceName || '')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Front face'))
        .setGroup(facesGroup);

      objectProperties
        .getOrCreate('backFaceResourceName')
        .setValue(objectContent.backFaceResourceName || '')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Back face'))
        .setGroup(facesGroup);

      objectProperties
        .getOrCreate('backFaceUpThroughWhichAxisRotation')
        .setValue(objectContent.backFaceUpThroughWhichAxisRotation || 'X')
        .setType('choice')
        .addChoice('X', 'X')
        .addChoice('Y', 'Y')
        .setLabel(_('Back face orientation'))
        .setDescription(
          _(
            'The top of the image can touch the **top face** (Y) or the **bottom face** (X).'
          )
        )
        .setGroup(_('Face orientation'))
        .setAdvanced(true);

      objectProperties
        .getOrCreate('leftFaceResourceName')
        .setValue(objectContent.leftFaceResourceName || '')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Left face'))
        .setGroup(facesGroup);

      objectProperties
        .getOrCreate('rightFaceResourceName')
        .setValue(objectContent.rightFaceResourceName || '')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Right face'))
        .setGroup(facesGroup);

      objectProperties
        .getOrCreate('topFaceResourceName')
        .setValue(objectContent.topFaceResourceName || '')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Top face'))
        .setGroup(facesGroup);

      objectProperties
        .getOrCreate('bottomFaceResourceName')
        .setValue(objectContent.bottomFaceResourceName || '')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Bottom face'))
        .setGroup(facesGroup);

      objectProperties
        .getOrCreate('frontFaceResourceRepeat')
        .setValue(objectContent.frontFaceResourceRepeat ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Front face'))
        .setGroup(tilingGroup);

      objectProperties
        .getOrCreate('backFaceResourceRepeat')
        .setValue(objectContent.backFaceResourceRepeat ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Back face'))
        .setGroup(tilingGroup);

      objectProperties
        .getOrCreate('leftFaceResourceRepeat')
        .setValue(objectContent.leftFaceResourceRepeat ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Left face'))
        .setGroup(tilingGroup);

      objectProperties
        .getOrCreate('rightFaceResourceRepeat')
        .setValue(objectContent.rightFaceResourceRepeat ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Right face'))
        .setGroup(tilingGroup);

      objectProperties
        .getOrCreate('topFaceResourceRepeat')
        .setValue(objectContent.topFaceResourceRepeat ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Top face'))
        .setGroup(tilingGroup);

      objectProperties
        .getOrCreate('bottomFaceResourceRepeat')
        .setValue(objectContent.bottomFaceResourceRepeat ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Bottom face'))
        .setGroup(tilingGroup);

      objectProperties
        .getOrCreate('tileScale')
        .setValue((objectContent.tileScale || 1).toString())
        .setType('number')
        .setLabel(_('Tile scale'))
        .setDescription(
          _(
            'The scale applied to tiled textures. A value of 1 displays them at the same size as in 2D.'
          )
        )
        .setGroup(tilingGroup);

      objectProperties
        .getOrCreate('frontFaceVisible')
        .setValue(objectContent.frontFaceVisible ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Front face'))
        .setGroup(_('Face visibility'))
        .setAdvanced(true);

      objectProperties
        .getOrCreate('backFaceVisible')
        .setValue(objectContent.backFaceVisible ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Back face'))
        .setGroup(_('Face visibility'))
        .setAdvanced(true);

      objectProperties
        .getOrCreate('leftFaceVisible')
        .setValue(objectContent.leftFaceVisible ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Left face'))
        .setGroup(_('Face visibility'))
        .setAdvanced(true);

      objectProperties
        .getOrCreate('rightFaceVisible')
        .setValue(objectContent.rightFaceVisible ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Right face'))
        .setGroup(_('Face visibility'))
        .setAdvanced(true);

      objectProperties
        .getOrCreate('topFaceVisible')
        .setValue(objectContent.topFaceVisible ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Top face'))
        .setGroup(_('Face visibility'))
        .setAdvanced(true);

      objectProperties
        .getOrCreate('bottomFaceVisible')
        .setValue(objectContent.bottomFaceVisible ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Bottom face'))
        .setGroup(_('Face visibility'))
        .setAdvanced(true);

      objectProperties
        .getOrCreate('materialType')
        .setValue(objectContent.materialType || 'StandardWithoutMetalness')
        .setType('choice')
        .addChoice('Basic', _('Basic (no lighting, no shadows)'))
        .addChoice(
          'StandardWithoutMetalness',
          _('Standard (without metalness)')
        )
        .setLabel(_('Material type'))
        .setGroup(_('Lighting'));

      objectProperties
        .getOrCreate('isCastingShadow')
        .setValue(objectContent.isCastingShadow ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Shadow casting'))
        .setGroup(_('Lighting'));

      objectProperties
        .getOrCreate('isReceivingShadow')
        .setValue(objectContent.isReceivingShadow ? 'true' : 'false')
        .setType('boolean')
        .setLabel(_('Shadow receiving'))
        .setGroup(_('Lighting'));

      return objectProperties;
    };
    Cube3DObject.content = {
      width: 100,
      height: 100,
      depth: 100,
      enableTextureTransparency: false,
      facesOrientation: 'Y',
      frontFaceResourceName: '',
      backFaceResourceName: '',
      backFaceUpThroughWhichAxisRotation: 'X',
      leftFaceResourceName: '',
      rightFaceResourceName: '',
      topFaceResourceName: '',
      bottomFaceResourceName: '',
      frontFaceVisible: true,
      backFaceVisible: true,
      leftFaceVisible: true,
      rightFaceVisible: true,
      topFaceVisible: true,
      bottomFaceVisible: true,
      frontFaceResourceRepeat: false,
      backFaceResourceRepeat: false,
      leftFaceResourceRepeat: false,
      rightFaceResourceRepeat: false,
      topFaceResourceRepeat: false,
      bottomFaceResourceRepeat: false,
      tileScale: 1,
      materialType: 'StandardWithoutMetalness',
      tint: '255;255;255',
      isCastingShadow: true,
      isReceivingShadow: true,
    };

    Cube3DObject.updateInitialInstanceProperty = function (
      instance,
      propertyName,
      newValue
    ) {
      return false;
    };

    Cube3DObject.getInitialInstanceProperties = function (instance) {
      const instanceProperties = new gd.MapStringPropertyDescriptor();
      return instanceProperties;
    };

    const object = extension
      .addObject(
        'Cube3DObject',
        _('3D Box'),
        _('A box with images for each face'),
        'JsPlatform/Extensions/3d_box.svg',
        Cube3DObject
      )
      .setCategory('General')
      .setAssetStoreTag('3d cubes')
      .setHelpPath('/objects/3d-box')
      .addPropertyGroup(_('Default size'))
      .addPropertyGroup(_('Textures'))
      .addPropertyGroup(_('Lighting'))
      .addPropertyGroup(_('Face visibility'))
      .addPropertyGroup(_('Face orientation'))
      // Effects are unsupported because the object is not rendered with PIXI.
      .addDefaultBehavior('ResizableCapability::ResizableBehavior')
      .addDefaultBehavior('ScalableCapability::ScalableBehavior')
      .addDefaultBehavior('FlippableCapability::FlippableBehavior')
      .addDefaultBehavior('Scene3D::Base3DBehavior')
      .markAsRenderedIn3D()
      .setIncludeFile('Extensions/3D/A_RuntimeObject3D.js')
      .addIncludeFile('Extensions/3D/A_RuntimeObject3DRenderer.js')
      .addIncludeFile('Extensions/3D/Cube3DRuntimeObject.js')
      .addIncludeFile('Extensions/3D/Cube3DRuntimeObjectPixiRenderer.js');

    // Properties expressions/conditions/actions:

    // Deprecated
    object
      .addExpressionAndConditionAndAction(
        'number',
        'Z',
        _('Z (elevation)'),
        _('the Z position (the "elevation")'),
        _('the Z position'),
        _('Position'),
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
      .setHidden()
      .setFunctionName('setZ')
      .setGetter('getZ');

    // Deprecated
    object
      .addExpressionAndConditionAndAction(
        'number',
        'Depth',
        _('Depth (size on Z axis)'),
        _('the depth (size on Z axis)'),
        _('the depth'),
        _('Size'),
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
      .setHidden()
      .setFunctionName('setDepth')
      .setGetter('getDepth');

    // Deprecated
    object
      .addScopedAction(
        'SetWidth',
        _('Width'),
        _('Change the width of an object.'),
        _('the width'),
        _('Size'),
        'res/actions/scaleWidth24_black.png',
        'res/actions/scaleWidth_black.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardOperatorParameters(
        'number',
        gd.ParameterOptions.makeNewOptions()
      )
      .setHidden()
      .markAsAdvanced()
      .setFunctionName('setWidth')
      .setGetter('getWidth');

    // Deprecated
    object
      .addScopedCondition(
        'Width',
        _('Width'),
        _('Compare the width of an object.'),
        _('the width'),
        _('Size'),
        'res/actions/scaleWidth24_black.png',
        'res/actions/scaleWidth_black.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardRelationalOperatorParameters(
        'number',
        gd.ParameterOptions.makeNewOptions()
      )
      .setHidden()
      .markAsAdvanced()
      .setFunctionName('getWidth');

    // Deprecated
    object
      .addScopedAction(
        'SetHeight',
        _('Height'),
        _('Change the height of an object.'),
        _('the height'),
        _('Size'),
        'res/actions/scaleHeight24_black.png',
        'res/actions/scaleHeight_black.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardOperatorParameters(
        'number',
        gd.ParameterOptions.makeNewOptions()
      )
      .setHidden()
      .markAsAdvanced()
      .setFunctionName('setHeight')
      .setGetter('getHeight');

    // Deprecated
    object
      .addScopedCondition(
        'Height',
        _('Height'),
        _('Compare the height of an object.'),
        _('the height'),
        _('Size'),
        'res/actions/scaleHeight24_black.png',
        'res/actions/scaleHeight_black.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardRelationalOperatorParameters(
        'number',
        gd.ParameterOptions.makeNewOptions()
      )
      .setHidden()
      .markAsAdvanced()
      .setFunctionName('getHeight');

    // Deprecated
    object
      .addScopedAction(
        'Scale',
        _('Scale'),
        _('Modify the scale of the specified object.'),
        _('the scale'),
        _('Size'),
        'res/actions/scale24_black.png',
        'res/actions/scale_black.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardOperatorParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(
          _('Scale (1 by default)')
        )
      )
      .setHidden()
      .markAsAdvanced()
      .setFunctionName('setScale')
      .setGetter('getScale');

    // Deprecated
    object
      .addExpressionAndConditionAndAction(
        'number',
        'ScaleX',
        _('Scale on X axis'),
        _("the width's scale of an object"),
        _("the width's scale"),
        _('Size'),
        'res/actions/scaleWidth24_black.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(
          _('Scale (1 by default)')
        )
      )
      .setHidden()
      .markAsAdvanced()
      .setFunctionName('setScaleX')
      .setGetter('getScaleX');

    // Deprecated
    object
      .addExpressionAndConditionAndAction(
        'number',
        'ScaleY',
        _('Scale on Y axis'),
        _("the height's scale of an object"),
        _("the height's scale"),
        _('Size'),
        'res/actions/scaleHeight24_black.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(
          _('Scale (1 by default)')
        )
      )
      .setHidden()
      .markAsAdvanced()
      .setFunctionName('setScaleY')
      .setGetter('getScaleY');

    // Deprecated
    object
      .addExpressionAndConditionAndAction(
        'number',
        'ScaleZ',
        _('Scale on Z axis'),
        _("the depth's scale of an object"),
        _("the depth's scale"),
        _('Size'),
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(
          _('Scale (1 by default)')
        )
      )
      .markAsAdvanced()
      .setHidden()
      .setFunctionName('setScaleZ')
      .setGetter('getScaleZ');

    // Deprecated
    object
      .addScopedAction(
        'FlipX',
        _('Flip the object horizontally'),
        _('Flip the object horizontally'),
        _('Flip horizontally _PARAM0_: _PARAM1_'),
        _('Effects'),
        'res/actions/flipX24.png',
        'res/actions/flipX.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .addParameter('yesorno', _('Activate flipping'))
      .markAsSimple()
      .setHidden()
      .setFunctionName('flipX');

    // Deprecated
    object
      .addScopedAction(
        'FlipY',
        _('Flip the object vertically'),
        _('Flip the object vertically'),
        _('Flip vertically _PARAM0_: _PARAM1_'),
        _('Effects'),
        'res/actions/flipY24.png',
        'res/actions/flipY.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .addParameter('yesorno', _('Activate flipping'))
      .markAsSimple()
      .setHidden()
      .setFunctionName('flipY');

    // Deprecated
    object
      .addScopedAction(
        'FlipZ',
        _('Flip the object on Z'),
        _('Flip the object on Z axis'),
        _('Flip on Z axis _PARAM0_: _PARAM1_'),
        _('Effects'),
        'res/conditions/3d_box.svg',
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .addParameter('yesorno', _('Activate flipping'))
      .markAsSimple()
      .setHidden()
      .setFunctionName('flipZ');

    // Deprecated
    object
      .addScopedCondition(
        'FlippedX',
        _('Horizontally flipped'),
        _('Check if the object is horizontally flipped'),
        _('_PARAM0_ is horizontally flipped'),
        _('Effects'),
        'res/actions/flipX24.png',
        'res/actions/flipX.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .setHidden()
      .setFunctionName('isFlippedX');

    // Deprecated
    object
      .addScopedCondition(
        'FlippedY',
        _('Vertically flipped'),
        _('Check if the object is vertically flipped'),
        _('_PARAM0_ is vertically flipped'),
        _('Effects'),
        'res/actions/flipY24.png',
        'res/actions/flipY.png'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .setHidden()
      .setFunctionName('isFlippedY');

    // Deprecated
    object
      .addScopedCondition(
        'FlippedZ',
        _('Flipped on Z'),
        _('Check if the object is flipped on Z axis'),
        _('_PARAM0_ is flipped on Z axis'),
        _('Effects'),
        'res/conditions/3d_box.svg',
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .setHidden()
      .setFunctionName('isFlippedZ');

    // Deprecated
    object
      .addExpressionAndConditionAndAction(
        'number',
        'RotationX',
        _('Rotation on X axis'),
        _('the rotation on X axis'),
        _('the rotation on X axis'),
        _('Angle'),
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(
          _('Angle (in degrees)')
        )
      )
      .setFunctionName('setRotationX')
      .setHidden()
      .setGetter('getRotationX');

    // Deprecated
    object
      .addExpressionAndConditionAndAction(
        'number',
        'RotationY',
        _('Rotation on Y axis'),
        _('the rotation on Y axis'),
        _('the rotation on Y axis'),
        _('Angle'),
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(
          _('Angle (in degrees)')
        )
      )
      .setFunctionName('setRotationY')
      .setHidden()
      .setGetter('getRotationY');

    object
      .addExpressionAndConditionAndAction(
        'boolean',
        'FaceVisibility',
        _('Face visibility'),
        _('a face should be visible'),
        _('having its _PARAM1_ face visible'),
        _('Face'),
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .addParameter(
        'stringWithSelector',
        _('Face'),
        JSON.stringify(['front', 'back', 'left', 'right', 'top', 'bottom']),
        false
      )
      .useStandardParameters(
        'boolean',
        gd.ParameterOptions.makeNewOptions().setDescription(_('Visible?'))
      )
      .setFunctionName('setFaceVisibility')
      .setGetter('isFaceVisible');

    // Deprecated
    object
      .addScopedAction(
        'TurnAroundX',
        _('Turn around X axis'),
        _(
          "Turn the object around X axis. This axis doesn't move with the object rotation."
        ),
        _('Turn _PARAM0_ from _PARAM1_° around X axis'),
        _('Angle'),
        'res/conditions/3d_box.svg',
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .addParameter('number', _('Rotation angle'), '', false)
      .markAsAdvanced()
      .setHidden()
      .setFunctionName('turnAroundX');

    // Deprecated
    object
      .addScopedAction(
        'TurnAroundY',
        _('Turn around Y axis'),
        _(
          "Turn the object around Y axis. This axis doesn't move with the object rotation."
        ),
        _('Turn _PARAM0_ from _PARAM1_° around Y axis'),
        _('Angle'),
        'res/conditions/3d_box.svg',
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .addParameter('number', _('Rotation angle'), '', false)
      .markAsAdvanced()
      .setHidden()
      .setFunctionName('turnAroundY');

    // Deprecated
    object
      .addScopedAction(
        'TurnAroundZ',
        _('Turn around Z axis'),
        _(
          "Turn the object around Z axis. This axis doesn't move with the object rotation."
        ),
        _('Turn _PARAM0_ from _PARAM1_° around Z axis'),
        _('Angle'),
        'res/conditions/3d_box.svg',
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .addParameter('number', _('Rotation angle'), '', false)
      .markAsAdvanced()
      .setHidden()
      .setFunctionName('turnAroundZ');

    object
      .addScopedAction(
        'SetFaceResource',
        _('Face image'),
        _('Change the image of the face.'),
        _('Change the image of _PARAM1_ face of _PARAM0_ to _PARAM2_'),
        _('Face'),
        'res/conditions/3d_box.svg',
        'res/conditions/3d_box.svg'
      )
      .addParameter('object', _('3D cube'), 'Cube3DObject', false)
      .addParameter(
        'stringWithSelector',
        _('Face'),
        JSON.stringify(['front', 'back', 'left', 'right', 'top', 'bottom']),
        false
      )
      .addParameter('imageResource', _('Image'), '', false)
      .setFunctionName('setFaceResourceName');

    object
      .addScopedAction(
        'SetTint',
        _('Tint color'),
        _('Change the tint of the cube.'),
        _('Change the tint of _PARAM0_ to _PARAM1_'),
        _('Effects'),
        'res/actions/color24.png',
        'res/actions/color.png'
      )
      .addParameter('object', _('3D Cube'), 'Cube3DObject', false)
      .addParameter('color', _('Tint'), '', false)
      .getCodeExtraInformation()
      .setFunctionName('setColor');

    extension
      .addExpressionAndConditionAndAction(
        'number',
        'CameraZ',
        _('Camera Z position'),
        _('the camera position on Z axis'),
        _('the camera position on Z axis (layer: _PARAM3_)'),
        '',
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .markAsAdvanced()
      .setFunctionName('gdjs.scene3d.camera.setCameraZ')
      .setGetter('gdjs.scene3d.camera.getCameraZ')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpressionAndConditionAndAction(
        'number',
        'CameraRotationX',
        _('Camera X rotation'),
        _('the camera rotation on X axis'),
        _('the camera rotation on X axis (layer: _PARAM3_)'),
        '',
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(
          _('Angle (in degrees)')
        )
      )
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .markAsAdvanced()
      .setFunctionName('gdjs.scene3d.camera.setCameraRotationX')
      .setGetter('gdjs.scene3d.camera.getCameraRotationX')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpressionAndConditionAndAction(
        'number',
        'CameraRotationY',
        _('Camera Y rotation'),
        _('the camera rotation on Y axis'),
        _('the camera rotation on Y axis (layer: _PARAM3_)'),
        '',
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(
          _('Angle (in degrees)')
        )
      )
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .markAsAdvanced()
      .setFunctionName('gdjs.scene3d.camera.setCameraRotationY')
      .setGetter('gdjs.scene3d.camera.getCameraRotationY')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpression(
        'CameraForwardX',
        _('Camera forward vector X component'),
        _('Return the camera forward vector X component.'),
        _('Camera basis'),
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .setFunctionName('gdjs.scene3d.camera.getCameraForwardX')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpression(
        'CameraForwardY',
        _('Camera forward vector Y component'),
        _('Return the camera forward vector Y component.'),
        _('Camera basis'),
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .setFunctionName('gdjs.scene3d.camera.getCameraForwardY')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpression(
        'CameraForwardZ',
        _('Camera forward vector Z component'),
        _('Return the camera forward vector Z component.'),
        _('Camera basis'),
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .setFunctionName('gdjs.scene3d.camera.getCameraForwardZ')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpression(
        'CameraUpX',
        _('Camera up vector X component'),
        _('Return the camera up vector X component.'),
        _('Camera basis'),
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .setFunctionName('gdjs.scene3d.camera.getCameraUpX')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpression(
        'CameraUpY',
        _('Camera up vector Y component'),
        _('Return the camera up vector Y component.'),
        _('Camera basis'),
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .setFunctionName('gdjs.scene3d.camera.getCameraUpY')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpression(
        'CameraUpZ',
        _('Camera up vector Z component'),
        _('Return the camera up vector Z component.'),
        _('Camera basis'),
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .setFunctionName('gdjs.scene3d.camera.getCameraUpZ')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpression(
        'CameraRightX',
        _('Camera right vector X component'),
        _('Return the camera right vector X component.'),
        _('Camera basis'),
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .setFunctionName('gdjs.scene3d.camera.getCameraRightX')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpression(
        'CameraRightY',
        _('Camera right vector Y component'),
        _('Return the camera right vector Y component.'),
        _('Camera basis'),
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .setFunctionName('gdjs.scene3d.camera.getCameraRightY')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpression(
        'CameraRightZ',
        _('Camera right vector Z component'),
        _('Return the camera right vector Z component.'),
        _('Camera basis'),
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .setFunctionName('gdjs.scene3d.camera.getCameraRightZ')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addAction(
        'TurnCameraTowardObject',
        _('Look at an object'),
        _(
          'Change the camera rotation to look at an object. The camera top always face the screen.'
        ),
        _('Change the camera rotation of _PARAM2_ to look at _PARAM1_'),
        _('Layers and cameras'),
        'res/conditions/3d_box.svg',
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('objectPtr', _('Object'), '')
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .addParameter('yesorno', _('Stand on Y instead of Z'), '', true)
      .setDefaultValue('false')
      .setFunctionName('gdjs.scene3d.camera.turnCameraTowardObject')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addAction(
        'TurnCameraTowardPosition',
        _('Look at a position'),
        _(
          'Change the camera rotation to look at a position. The camera top always face the screen.'
        ),
        _(
          'Change the camera rotation of _PARAM4_ to look at _PARAM1_; _PARAM2_; _PARAM3_'
        ),
        '',
        'res/conditions/3d_box.svg',
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('number', _('X position'))
      .addParameter('number', _('Y position'))
      .addParameter('number', _('Z position'))
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .addParameter('yesorno', _('Stand on Y instead of Z'), '', true)
      .setDefaultValue('false')
      .setFunctionName('gdjs.scene3d.camera.turnCameraTowardPosition')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpressionAndConditionAndAction(
        'number',
        'CameraNearPlane',
        _('Camera near plane'),
        _('the camera near plane distance'),
        _('the camera near plane distance'),
        '',
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(_('Distance (> 0)'))
      )
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .markAsAdvanced()
      .setFunctionName('gdjs.scene3d.camera.setNearPlane')
      .setGetter('gdjs.scene3d.camera.getNearPlane')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpressionAndConditionAndAction(
        'number',
        'CameraFarPlane',
        _('Camera far plane'),
        _('the camera far plane distance'),
        _('the camera far plane distance'),
        '',
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(_('Distance (> 0)'))
      )
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .markAsAdvanced()
      .setFunctionName('gdjs.scene3d.camera.setFarPlane')
      .setGetter('gdjs.scene3d.camera.getFarPlane')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    extension
      .addExpressionAndConditionAndAction(
        'number',
        'CameraFov',
        _('Camera field of view (fov)'),
        _('the camera field of view'),
        _('the camera field of view'),
        '',
        'res/conditions/3d_box.svg'
      )
      .addCodeOnlyParameter('currentScene', '')
      .useStandardParameters(
        'number',
        gd.ParameterOptions.makeNewOptions().setDescription(
          _('Field of view in degrees (between 0° and 180°)')
        )
      )
      .addParameter('layer', _('Layer'), '', true)
      .setDefaultValue('""')
      .addParameter('expression', _('Camera number (default : 0)'), '', true)
      .setDefaultValue('0')
      .markAsAdvanced()
      .setFunctionName('gdjs.scene3d.camera.setFov')
      .setGetter('gdjs.scene3d.camera.getFov')
      .setIncludeFile('Extensions/3D/Scene3DTools.js');

    const cameraGroup = _('3D Cameras');
    const cameraIcon = 'res/conditions/3d_box.svg';
    const cameraHelp = _('Choose a scene camera or use a string expression returning its ID or "name:" followed by its exact name. Camera changes are local to this device.');
    const coordinates = [_('X position'), _('Y position'), _('Z position')];
    const offset = [_('X offset'), _('Y offset'), _('Z offset')];
    /** @type {Array<[string,string,string,string,(string|string[])[]?,string?]>} */
    const cameraInstructions = [
      ['CutCamera', 'cut', _('Cut to a camera'), _('Cut to camera _PARAM1_')],
      ['BlendCamera', 'blend', _('Blend to a camera'), _('Blend to camera _PARAM1_ over _PARAM2_ seconds with _PARAM3_ easing'), [_('Duration in seconds'), ['stringWithSelector', _('Easing'), '["linear","smooth"]']], _('Moves from the current view. Projection changes at the end. Repeating the same destination keeps the current blend.')],
      ['SetCameraPosition', 'position', _('Set camera position'), _('Set camera _PARAM1_ position to _PARAM2_, _PARAM3_, _PARAM4_'), coordinates],
      ['SetCameraRotation', 'rotation', _('Set camera rotation'), _('Set camera _PARAM1_ rotation to _PARAM2_°, _PARAM3_°, _PARAM4_°'), [_('X rotation'), _('Y rotation'), _('Z rotation')]],
      ['SetCameraFov', 'fov', _('Set camera field of view'), _('Set camera _PARAM1_ vertical field of view to _PARAM2_°'), [_('Vertical field of view in degrees')]],
      ['SetCameraZoom', 'zoom', _('Set optical zoom'), _('Set camera _PARAM1_ zoom to _PARAM2_'), [_('Zoom factor')]],
      ['SetCameraProjection', 'projection', _('Set camera projection'), _('Use _PARAM2_ projection on camera _PARAM1_ with vertical extent _PARAM3_'), [['stringWithSelector', _('Projection'), '["perspective","orthographic"]'], _('Orthographic height at zoom 1 (0 fits the viewport)')]],
      ['AimCamera', 'aim', _('Look at a point'), _('Aim camera _PARAM1_ at _PARAM2_, _PARAM3_, _PARAM4_'), coordinates],
      ['AimCameraAtObject', 'aimAtObject', _('Keep looking at an object'), _('Aim camera _PARAM1_ at _PARAM2_'), [['objectPtr', _('3D object')]]],
      ['FollowCamera', 'follow', _('Follow an object'), _('Move camera _PARAM1_ with _PARAM2_ at world offset _PARAM3_, _PARAM4_, _PARAM5_'), [['objectPtr', _('3D object')], ...offset]],
      ['AttachCamera', 'attach', _('Attach a camera to an object'), _('Move camera _PARAM1_ with _PARAM2_ at local offset _PARAM3_, _PARAM4_, _PARAM5_'), [['objectPtr', _('3D object')], ...offset], _('The offset rotates with the object. Camera rotation is controlled independently.')],
      ['StopCameraTracking', 'stop', _('Stop all camera tracking'), _('Stop moving and aiming camera _PARAM1_ automatically')],
      ['DetachCamera', 'detach', _('Detach camera position'), _('Stop following with camera _PARAM1_')],
      ['ResetCamera', 'reset', _('Reset a camera'), _('Restore camera _PARAM1_ to its scene settings')],
      ['CameraActive', 'active', _('Camera is active'), _('Camera _PARAM1_ is active')],
      ['CameraTransitioning', 'transitioning', _('Camera transition in progress'), _('Blending to camera _PARAM1_')],
      ['CameraFinished', 'finished', _('Camera transition finished'), _('Finished blending to camera _PARAM1_'), [], _('True for one event tick at completion. A cut cancels the blend.')],
      ['InsideCameraFrustum', 'inside', _('Object pivot inside camera frustum'), _('The pivot of _PARAM2_ is inside camera _PARAM1_'), [['objectPtr', _('3D object')]], _('Checks the first picked 3D object’s renderer pivot, including the clipping planes. Ignores occlusion, visibility and mesh extent.')],
    ];
    for(const [type, method, label, sentence, parameters, help] of cameraInstructions) {
      const condition = ['active','transitioning','finished','inside'].includes(method);
      const metadata = (condition
        ? extension.addCondition(type,label,help || cameraHelp,sentence,cameraGroup,cameraIcon,cameraIcon)
        : extension.addAction(type,label,help || cameraHelp,sentence,cameraGroup,cameraIcon,cameraIcon))
        .addCodeOnlyParameter('currentScene', '')
        .addParameter('string', _('Scene camera'), 'sceneCamera');
      for (const parameter of parameters || []) {
        if (Array.isArray(parameter))
          metadata.addParameter(parameter[0], parameter[1], parameter[2] || '');
        else metadata.addParameter('expression', parameter, '');
      }
      metadata.setFunctionName('gdjs.scene3d.director.'+method).setIncludeFile('Extensions/3D/Scene3DTools.js');
    }
    /** @type {Array<[string,string,string,boolean?]>} */
    const cameraExpressions = [
      ['ActiveCameraName','activeName',_('Active 3D camera name'),true],
      ['ActiveCameraId','activeId',_('Active 3D camera ID'),true],
      ['SceneCameraX','x',_('Current 3D view X position')],
      ['SceneCameraY','y',_('Current 3D view Y position')],
      ['SceneCameraZ','z',_('Current 3D view Z position')],
      ['SceneCameraRotationX','rotationX',_('Current 3D view X rotation in degrees')],
      ['SceneCameraRotationY','rotationY',_('Current 3D view Y rotation in degrees')],
      ['SceneCameraRotationZ','rotationZ',_('Current 3D view Z rotation in degrees')],
      ['SceneCameraFov','fieldOfView',_('Current vertical field of view in degrees')],
      ['CameraProgress','progress',_('Camera transition progress from 0 to 1 (1 when idle)')],
    ];
    for (const [type, method, label, string] of cameraExpressions) {
      const metadata = string
        ? extension.addStrExpression(type,label,label,cameraGroup,cameraIcon)
        : extension.addExpression(type,label,label,cameraGroup,cameraIcon);
      metadata.addCodeOnlyParameter('currentScene','').setFunctionName('gdjs.scene3d.director.'+method).setIncludeFile('Extensions/3D/Scene3DTools.js');
    }

    const environmentGroup = _('3D environment');
    const environmentIcon = 'res/actions/effect_black.svg';
    const environmentHelp = _('Affects all 3D groups in the current scene on this device. 2D layers keep their own effects.');
    for (const [suffix, label, valueType, method] of [
      ['Parameter', _('Scene effect property (number)'), 'expression', 'setEnvironmentEffectDoubleParameter'],
      ['StringParameter', _('Scene effect property (text or choice)'), 'string', 'setEnvironmentEffectStringParameter'],
      ['BooleanParameter', _('Scene effect property (boolean)'), 'yesorno', 'setEnvironmentEffectBooleanParameter'],
    ]) {
      extension.addAction(
        'SetEnvironmentEffect' + suffix, label, environmentHelp,
        _('Set _PARAM2_ to _PARAM3_ for scene effect _PARAM1_'),
        environmentGroup, environmentIcon, environmentIcon
      )
        .addCodeOnlyParameter('currentScene', '')
        .addParameter('layerEffectName', _('Scene effect or light'), 'sceneEnvironment')
        .addParameter('layerEffectParameterName', _('Property'), 'sceneEnvironment')
        .addParameter(valueType, _('New value'), '')
        .setFunctionName('gdjs.evtTools.camera.' + method);
    }
    extension.addAction(
      'EnableEnvironmentEffect', _('Enable or disable a scene effect'), environmentHelp,
      _('Enable scene effect _PARAM1_ (yes or no) _PARAM2_'),
      environmentGroup, environmentIcon, environmentIcon
    )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layerEffectName', _('Scene effect or light'), 'sceneEnvironment')
      .addParameter('yesorno', _('Enable'), '')
      .setFunctionName('gdjs.evtTools.camera.enableEnvironmentEffect');
    extension.addCondition(
      'EnvironmentEffectEnabled', _('Scene effect is enabled'), environmentHelp,
      _('Scene effect _PARAM1_ is enabled'), environmentGroup, environmentIcon, environmentIcon
    )
      .addCodeOnlyParameter('currentScene', '')
      .addParameter('layerEffectName', _('Scene effect or light'), 'sceneEnvironment')
      .setFunctionName('gdjs.evtTools.camera.isEnvironmentEffectEnabled');
    for (const [name, label, method] of [
      ['EnvironmentEffectNumber', _('Current scene effect property'), 'getEnvironmentEffectNumber'],
      ['AuthoredEnvironmentEffectNumber', _('Initial scene effect property'), 'getAuthoredEnvironmentEffectNumber'],
    ]) {
      extension.addExpression(name, label, environmentHelp, environmentGroup, environmentIcon)
        .addCodeOnlyParameter('currentScene', '')
        .addParameter('layerEffectName', _('Scene effect or light'), 'sceneEnvironment')
        .addParameter('layerEffectParameterName', _('Numeric property'), 'sceneEnvironment')
        .setFunctionName('gdjs.evtTools.camera.' + method);
    }

    {
      const effect = extension
        .addEffect('LinearFog')
        .setFullName(_('Fog (linear)'))
        .setDescription(_('Linear fog for 3D objects.'))
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/LinearFog.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('color')
        .setValue('255;255;255')
        .setLabel(_('Fog color'))
        .setType('color');
      properties
        .getOrCreate('near')
        .setValue('200')
        .setLabel(_('Distance where the fog starts'))
        .setType('number');
      properties
        .getOrCreate('far')
        .setValue('2000')
        .setLabel(_('Distance where the fog is fully opaque'))
        .setType('number');
    }
    {
      const effect = extension
        .addEffect('ExponentialFog')
        .setFullName(_('Fog (exponential)'))
        .setDescription(_('Exponential fog for 3D objects.'))
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/ExponentialFog.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('color')
        .setValue('255;255;255')
        .setLabel(_('Fog color'))
        .setType('color');
      properties
        .getOrCreate('mode')
        .setType('choice')
        .setValue('exp2')
        .setLabel(_('Fog curve'))
        .addChoice('exponential', _('Exponential'))
        .addChoice('exp2', _('Exponential squared'));
      properties
        .getOrCreate('density')
        .setValue('0.0012')
        .setLabel(_('Density'))
        .setDescription(
          _(
            'Density of the fog. Usual values are between 0.0005 (far away) and 0.005 (very thick fog).'
          )
        )
        .setType('number');
    }
    {
      const effect = extension
        .addEffect('AmbientLight')
        .setFullName(_('Ambient light'))
        .setDescription(
          _(
            'A light that illuminates all objects from every direction. Often used along with a Directional light (though a Hemisphere light can be used instead of an Ambient light).'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .setHelpPath('/objects/3d-light')
        .addIncludeFile('Extensions/3D/AmbientLight.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('color')
        .setValue('255;255;255')
        .setLabel(_('Light color'))
        .setType('color');
      properties
        .getOrCreate('intensity')
        .setValue('0.75')
        .setLabel(_('Intensity'))
        .setType('number');
    }
    {
      const effect = extension
        .addEffect('ShadowSettings')
        .setFullName(_('Scene shadows'))
        .setDescription(_('Set shadow resolution and filtering for all lights in the scene.'))
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/ShadowSettings.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('shadowsEnabled')
        .setValue('true')
        .setType('boolean')
        .setLabel(_('Enable scene shadows'));
      properties
        .getOrCreate('shadowQuality')
        .setValue('medium')
        .addChoice('low', _('Low quality (512)'))
        .addChoice('medium', _('Medium quality (1024)'))
        .addChoice('high', _('High quality (2048)'))
        .addChoice('ultra', _('Ultra (4096, high memory use)'))
        .setLabel(_('Shadow quality'))
        .setDescription(
          _(
            'Resolution for all shadow maps in the scene.'
          )
        )
        .setType('choice')
        .setGroup(_('Shadows'));
      properties
        .getOrCreate('shadowFilter')
        .setValue('pcf')
        .setType('choice')
        .addChoice('hard', _('Hard edges'))
        .addChoice('pcf', _('PCF (4 samples)'))
        .addChoice('pcf-high', _('PCF High (9 samples)'))
        .setLabel(_('Shadow filter'))
        .setDescription(
          _(
            'Filtering for all scene shadows. Changing this setting can recompile materials.'
          )
        )
        .setGroup(_('Shadows'));
    }
    {
      const effect = extension
        .addEffect('DirectionalLight')
        .setFullName(_('Directional light'))
        .setDescription(
          _(
            'A distant light like the sun. Its direction controls the lighting and optional shadows. Use hemisphere lighting to fill surfaces facing away from the sun.'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .setHelpPath('/objects/3d-light')
        .addIncludeFile('Extensions/3D/DirectionalLight.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('color')
        .setValue('255;255;255')
        .setLabel(_('Light color'))
        .setType('color');
      properties
        .getOrCreate('intensity')
        .setValue('0.5')
        .setLabel(_('Intensity'))
        .setType('number');
      properties
        .getOrCreate('top')
        .setValue('Z+')
        .setLabel(_('3D world top'))
        .setType('choice')
        .addChoice('Z+', _('Z+'))
        .addChoice('Y-', _('Y-'))
        .setGroup(_('Orientation'));
      properties
        .getOrCreate('elevation')
        .setValue('45')
        .setLabel(_('Elevation'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getDegreeAngle())
        .setGroup(_('Orientation'))
        .setDescription(_('Maximal elevation is reached at 90°.'));
      properties
        .getOrCreate('rotation')
        .setValue('0')
        .setLabel(_('Rotation'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getDegreeAngle())
        .setGroup(_('Orientation'));
      properties
        .getOrCreate('isCastingShadow')
        .setValue('false')
        .setLabel(_('Shadow casting'))
        .setType('boolean')
        .setGroup(_('Shadows'));
      properties
        .getOrCreate('shadowRenderingMode')
        .setValue('fittedToCameraView')
        .addChoice('fittedToCameraView', _('Camera cascades'))
        .addChoice('fitToCasters', _('Fit shadow casters'))
        .addChoice('cameraBox', _('Fixed size around the camera'))
        .setLabel(_('Shadow coverage'))
        .setDescription(
          _(
            'Cascades follow the camera. Fit shadow casters uses one map for the scene and works best with static objects.'
          )
        )
        .setType('choice')
        .setGroup(_('Shadows'));
      properties
        .getOrCreate('shadowBoxSize')
        .setValue('4000')
        .setLabel(_('Shadow box size'))
        .setDescription(
          _(
            'Side length in scene pixels for fixed size coverage around the camera. This uses one map, including objects behind the camera.'
          )
        )
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setGroup(_('Shadows'));
      properties
        .getOrCreate('shadowCascades')
        .setValue('3')
        .setLabel(_('Shadow cascades'))
        .setType('number')
        .setDescription(
          _(
            'Use 1, 2, 3 or 4 camera slices. Each slice draws a separate shadow map. Applies to camera cascades only.'
          )
        )
        .setGroup(_('Shadows'));
      properties
        .getOrCreate('shadowLambda')
        .setValue('0.5')
        .setLabel(_('Cascade distribution'))
        .setType('number')
        .setDescription(
          _(
            'From 0 for equal distances to 1 for more detail near the camera. Applies to multiple camera cascades only.'
          )
        )
        .setGroup(_('Shadows'));
      properties
        .getOrCreate('shadowDistance')
        .setValue('2000')
        .setLabel(_('Shadow distance'))
        .setDescription(
          _(
            'Maximum reach of camera cascades in scene pixels, capped by the far plane.'
          )
        )
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setGroup(_('Shadows'));
      properties
        .getOrCreate('shadowBiasMode')
        .setValue('automatic')
        .addChoice('automatic', _('Automatic'))
        .addChoice('manual', _('Manual'))
        .setType('choice')
        .setLabel(_('Shadow bias mode'))
        .setGroup(_('Shadows'));
      properties
        .getOrCreate('minimumShadowBias')
        .setValue('0')
        .setLabel(_('Shadow bias'))
        .setDescription(
          _(
            'Fraction of the shadow depth range. In manual mode zero applies no depth offset. Increase slightly to remove stripes. Excessive bias detaches shadows.'
          )
        )
        .setType('number')
        .setGroup(_('Shadows'));
      properties
        .getOrCreate('shadowNormalBias')
        .setValue('0')
        .setLabel(_('Shadow normal bias'))
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setDescription(
          _(
            'Offset along the surface normal, in scene pixels. In manual mode zero applies no normal offset.'
          )
        )
        .setType('number')
        .setGroup(_('Shadows'));
    }
    {
      const effect = extension
        .addEffect('HemisphereLight')
        .setFullName(_('Hemisphere light'))
        .setDescription(
          _(
            'A light that illuminates objects from every direction with a gradient. Often used along with a Directional light.'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .setHelpPath('/objects/3d-light')
        .addIncludeFile('Extensions/3D/HemisphereLight.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('skyColor')
        .setValue('255;255;255')
        .setLabel(_('Sky color'))
        .setType('color');
      properties
        .getOrCreate('groundColor')
        .setValue('127;127;127')
        .setLabel(_('Ground color'))
        .setType('color');
      properties
        .getOrCreate('intensity')
        .setValue('0.5')
        .setLabel(_('Intensity'))
        .setType('number');
      properties
        .getOrCreate('top')
        .setValue('Z+')
        .setLabel(_('3D world top'))
        .setType('choice')
        .addChoice('Z+', _('Z+'))
        .addChoice('Y-', _('Y-'))
        .setGroup(_('Orientation'));
      properties
        .getOrCreate('elevation')
        .setValue('90')
        .setLabel(_('Elevation'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getDegreeAngle())
        .setGroup(_('Orientation'))
        .setDescription(_('Maximal elevation is reached at 90°.'));
      properties
        .getOrCreate('rotation')
        .setValue('0')
        .setLabel(_('Rotation'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getDegreeAngle())
        .setGroup(_('Orientation'));
    }
    {
      const effect = extension
        .addEffect('Skybox')
        .setFullName(_('Skybox'))
        .setDescription(
          _(
            'Display a cube background. It also lights the scene unless a hemisphere light supplies the environment.'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/Skybox.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('rightFaceResourceName')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Right face (X+)'));
      properties
        .getOrCreate('leftFaceResourceName')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Left face (X-)'));
      properties
        .getOrCreate('topFaceResourceName')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Top face (Y+)'));
      properties
        .getOrCreate('bottomFaceResourceName')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Bottom face (Y-)'));
      properties
        .getOrCreate('frontFaceResourceName')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Front face (Z+)'));
      properties
        .getOrCreate('backFaceResourceName')
        .setType('resource')
        .addExtraInfo('image')
        .setLabel(_('Back face (Z-)'));
    }
    {
      const effect = extension
        .addEffect('HueAndSaturation')
        .setFullName(_('Hue and saturation'))
        .setDescription(
          _(
            'Adjust hue and saturation after tone mapping. The order of color adjustments matters.'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/HueAndSaturationEffect.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('hue')
        .setValue('0')
        .setLabel(_('Hue'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getDegreeAngle())
        .setDescription(_('Between -180° and 180°'));
      properties
        .getOrCreate('saturation')
        .setValue('0')
        .setLabel(_('Saturation'))
        .setType('number')
        .setDescription(_('Between -1 and 1'));
    }
    {
      const effect = extension
        .addEffect('Exposure')
        .setFullName(_('Exposure'))
        .setDescription(
          _(
            'Scale the light before tone mapping. This setting overrides the exposure of the tone mapping effect.'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/ExposureEffect.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('exposure')
        .setValue('1')
        .setLabel(_('Exposure'))
        .setType('number')
        .setDescription(_('Positive value'));
    }
    {
      const effect = extension
        .addEffect('ToneMapping')
        .setFullName(_('Tone mapping'))
        .setDescription(
          _(
            'Map HDR lighting to the display. Pixi applies the curve after ambient occlusion and bloom, before color adjustments.'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/ToneMappingEffect.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('mode')
        .setValue('None')
        .setLabel(_('Mode'))
        .setType('choice')
        .addChoice('None', _('None (no tone curve)'))
        .addChoice('ACES', _('ACES Filmic (cinematic, contrasted)'))
        .addChoice('Reinhard', _('Reinhard'))
        .addChoice('Uncharted2', _('Uncharted 2'));
      properties
        .getOrCreate('exposure')
        .setValue('1')
        .setLabel(_('Exposure'))
        .setType('number')
        .setDescription(_('Used when no separate Exposure effect is enabled.'));
    }
    {
      const effect = extension
        .addEffect('Bloom')
        .setFullName(_('Bloom'))
        .setDescription(
          _(
            'Make the brightest parts of the scene glow. Pixi processes bloom before tone mapping.'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/BloomEffect.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('strength')
        .setValue('0.5')
        .setLabel(_('Strength'))
        .setType('number')
        .setDescription(_('Nonnegative amount of glow added to the scene.'));
      properties
        .getOrCreate('radius')
        .setValue('0.4')
        .setLabel(_('Radius'))
        .setType('number')
        .setDescription(_('From 0 for a tight halo to 1 for the widest blur.'));
      properties
        .getOrCreate('threshold')
        .setValue('0.85')
        .setLabel(_('Threshold'))
        .setType('number')
        .setDescription(
          _(
            'HDR threshold on the brightest channel. Values above 1 isolate highlights brighter than white. The transition starts at half the threshold.'
          )
        );
      properties
        .getOrCreate('levels')
        .setValue('5')
        .setLabel(_('Blur levels'))
        .setType('number')
        .setDescription(
          _(
            'Use 1 to 12 levels. Each extra level halves the buffer size and extends the glow. Changing this rebuilds the bloom passes.'
          )
        )
        .setAdvanced(true);
      properties
        .getOrCreate('resolution')
        .setValue('0.5')
        .setLabel(_('Bloom resolution'))
        .setType('number')
        .setDescription(
          _(
            'Texels per logical pixel for the largest blur level, above 0 and up to 1. Changing this affects halo width and rebuilds the bloom passes.'
          )
        )
        .setAdvanced(true);
    }
    {
      const effect = extension
        .addEffect('BrightnessAndContrast')
        .setFullName(_('Brightness and contrast.'))
        .setDescription(
          _(
            'Adjust brightness and contrast after tone mapping. The order of color adjustments matters.'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/BrightnessAndContrastEffect.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('brightness')
        .setValue('0')
        .setLabel(_('Brightness'))
        .setType('number')
        .setDescription(_('Between -1 and 1'));
      properties
        .getOrCreate('contrast')
        .setValue('0')
        .setLabel(_('Contrast'))
        .setType('number')
        .setDescription(_('Between -1 and 1'));
    }
    {
      const effect = extension
        .addEffect('SSAO')
        .setFullName(_('Ambient occlusion (SSAO)'))
        .setDescription(
          _(
            'Darken the creases, holes and corners where the ambient light is blocked by nearby surfaces.'
          )
        )
        .markAsNotWorkingForObjects()
        .markAsOnlyWorkingFor3D()
        .addIncludeFile('Extensions/3D/SSAOEffect.js');
      const properties = effect.getProperties();
      properties
        .getOrCreate('radius')
        .setValue('100')
        .setLabel(_('Radius'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setDescription(
          _(
            'Distance up to which surfaces darken each other. A radius close to the size of the objects gives the best results.'
          )
        );
      properties
        .getOrCreate('intensity')
        .setValue('3')
        .setLabel(_('Intensity'))
        .setType('number');
      properties
        .getOrCreate('maxDistance')
        .setValue('100')
        .setLabel(_('Maximum depth gap'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setDescription(
          _(
            'Depth difference at which a nearby object stops darkening a surface. Reduce this positive distance if halos appear.'
          )
        )
        .setAdvanced(true);
      properties
        .getOrCreate('bias')
        .setValue('2.5')
        .setLabel(_('Depth bias'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setDescription(
          _(
            'Increase this offset to reduce speckles on flat surfaces. Too much can remove contact shadows.'
          )
        )
        .setAdvanced(true);
      properties
        .getOrCreate('power')
        .setValue('1.5')
        .setLabel(_('Occlusion exponent'))
        .setType('number')
        .setDescription(
          _('Positive exponent. Larger values darken occluded regions.')
        )
        .setAdvanced(true);
      properties
        .getOrCreate('blurStep')
        .setValue('1.5')
        .setLabel(_('Blur spacing'))
        .setType('number')
        .setDescription(_('Distance between blur samples in occlusion texels.'))
        .setAdvanced(true);
      properties
        .getOrCreate('fadeStart')
        .setValue('0')
        .setLabel(_('Fade start'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setDescription(_('Camera depth at which occlusion starts fading.'))
        .setAdvanced(true);
      properties
        .getOrCreate('fadeEnd')
        .setValue('0')
        .setLabel(_('Fade end'))
        .setType('number')
        .setMeasurementUnit(gd.MeasurementUnit.getPixel())
        .setDescription(
          _(
            'Camera depth where occlusion disappears. Use a value above the start to enable fading.'
          )
        )
        .setAdvanced(true);
      properties
        .getOrCreate('resolution')
        .setType('choice')
        .setLabel(_('Occlusion resolution'))
        .setValue('inherit')
        .addChoice('inherit', _('Match the view'))
        .addChoice('1', _('1 texel per logical pixel'))
        .addChoice('0.75', _('0.75 texels per logical pixel'))
        .addChoice('0.5', _('0.5 texels per logical pixel'))
        .setDescription(
          _(
            'Fixed densities can soften contacts on high-resolution displays. Changing this rebuilds the occlusion passes.'
          )
        )
        .setAdvanced(true);
      properties
        .getOrCreate('sceneNormals')
        .setValue('false')
        .setType('boolean')
        .setLabel(_('Request scene normals'))
        .setDescription(
          _(
            'Include surface and normal map details. Requires an extra buffer and disables view MSAA on WebGL.'
          )
        )
        .setAdvanced(true);
      properties
        .getOrCreate('quality')
        .setValue('High')
        .setLabel(_('Quality'))
        .setType('choice')
        .addChoice('Performance', _('Performance (4 samples)'))
        .addChoice('Low', _('Low (8 samples)'))
        .addChoice('Medium', _('Medium (12 samples)'))
        .addChoice('High', _('High (16 samples)'))
        .addChoice('Ultra', _('Ultra (32 samples)'))
        .setDescription(
          _(
            'Higher qualities use more samples, giving less noisy shadows but being slower to render.'
          )
        );
    }
    // Don't forget to update the alert condition in Model3DEditor.js when
    // adding a new light.

    return extension;
  },
  /**
   * You can optionally add sanity tests that will check the basic working
   * of your extension behaviors/objects by instantiating behaviors/objects
   * and setting the property to a given value.
   *
   * If you don't have any tests, you can simply return an empty array.
   *
   * But it is recommended to create tests for the behaviors/objects properties you created
   * to avoid mistakes.
   */
  runExtensionSanityTests: function (gd, extension) {
    return [];
  },
  /**
   * Register editors for objects.
   *
   * ℹ️ Run `node import-GDJS-Runtime.js` (in newIDE/app/scripts) if you make any change.
   */
  registerEditorConfigurations: function (objectsEditorService) {},
  /**
   * Register renderers for instance of objects on the scene editor.
   *
   * ℹ️ Run `node import-GDJS-Runtime.js` (in newIDE/app/scripts) if you make any change.
   */
  registerInstanceRenderers: function (objectsRenderingService) {
    const RenderedInstance = objectsRenderingService.RenderedInstance;
    const Rendered3DInstance = objectsRenderingService.Rendered3DInstance;
    const PIXI = objectsRenderingService.PIXI;
    const PIXI3D = objectsRenderingService.PIXI3D;
    const prepareSkinnedModelSource =
      objectsRenderingService.prepareSkinnedModelSource;

    const { setNodeRotationZYX, computeWorldBoundingBox } =
      objectsRenderingService.Pixi3DMath;

    /**
     * @param {PIXI3D.Container3D} node
     * @returns {PIXI3D.Box}
     */
    const computeNodeBoundingBox = (node) =>
      computeWorldBoundingBox(node, undefined, true);

    /** @type {Record<number, number>} */
    const materialIndexToFaceIndex = {
      0: 3,
      1: 2,
      2: 5,
      3: 4,
      4: 0,
      5: 1,
    };

    /** @type {Array<{ positions: readonly number[]; normals: readonly number[] }>} */
    const CUBE_FACE_SPECS = [
      // 0: Right (+X)
      {
        positions: [
          0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5,
        ],
        normals: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0],
      },
      // 1: Left (-X)
      {
        positions: [
          -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, -0.5, -0.5, -0.5, -0.5, 0.5,
        ],
        normals: [-1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0],
      },
      // 2: Bottom (+Y local, becomes -Y in world)
      {
        positions: [
          -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
        ],
        normals: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
      },
      // 3: Top (-Y local, becomes +Y in world)
      {
        positions: [
          -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5, -0.5, -0.5, 0.5, -0.5, -0.5,
        ],
        normals: [0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0],
      },
      // 4: Front (+Z)
      {
        positions: [
          -0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5,
        ],
        normals: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
      },
      // 5: Back (-Z)
      {
        positions: [
          0.5, 0.5, -0.5, -0.5, 0.5, -0.5, 0.5, -0.5, -0.5, -0.5, -0.5, -0.5,
        ],
        normals: [0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1],
      },
    ];

    const CW_QUAD_INDICES = new Uint16Array([0, 1, 2, 2, 1, 3]);
    const CCW_QUAD_INDICES = new Uint16Array([0, 2, 1, 2, 3, 1]);

    /** @type {Record<number, [number, number]>} */
    const noRepeatTextureVertexIndexToUvMapping = {
      0: [0, 0],
      1: [1, 0],
      2: [0, 1],
      3: [1, 1],
    };

    /** @type {Record<number, [number, number]>} */
    const noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ = {
      0: [0, 1],
      1: [0, 0],
      2: [1, 1],
      3: [1, 0],
    };

    /**
     * @param {number} meshIndex
     * @param {boolean} shouldOrientateFacesTowardsY
     * @param {boolean} shouldBackFaceBeUpThroughXAxisRotation
     * @returns {Float32Array}
     */
    const computeNonRepeatingFaceUvs = (
      meshIndex,
      shouldOrientateFacesTowardsY,
      shouldBackFaceBeUpThroughXAxisRotation
    ) => {
      const uvs = new Float32Array(8);
      for (let indexOnFace = 0; indexOnFace < 4; indexOnFace++) {
        let x = 0;
        let y = 0;
        if (meshIndex === 0) {
          [x, y] = shouldOrientateFacesTowardsY
            ? noRepeatTextureVertexIndexToUvMapping[indexOnFace]
            : noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ[
                indexOnFace
              ];
        } else if (meshIndex === 1) {
          if (shouldOrientateFacesTowardsY) {
            [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
          } else {
            [x, y] =
              noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ[
                indexOnFace
              ];
            x = 1 - x;
            y = 1 - y;
          }
        } else if (meshIndex === 3) {
          [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
          if (!shouldOrientateFacesTowardsY) {
            x = 1 - x;
            y = 1 - y;
          }
        } else if (meshIndex === 5) {
          [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
          if (shouldBackFaceBeUpThroughXAxisRotation) {
            x = 1 - x;
            y = 1 - y;
          }
        } else {
          [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
        }
        uvs[indexOnFace * 2] = x;
        uvs[indexOnFace * 2 + 1] = y;
      }
      return uvs;
    };

    /** @type {Map<string, PIXI3D.Geometry3D>} */
    const sharedStaticFaceGeometries = new Map();

    /**
     * @param {number} meshIndex
     * @param {boolean} shouldOrientateFacesTowardsY
     * @param {boolean} shouldBackFaceBeUpThroughXAxisRotation
     * @param {boolean} isInvertedWinding
     * @returns {PIXI3D.Geometry3D}
     */
    const getSharedStaticFaceGeometry = (
      meshIndex,
      shouldOrientateFacesTowardsY,
      shouldBackFaceBeUpThroughXAxisRotation,
      isInvertedWinding
    ) => {
      const orientationVariant =
        meshIndex === 0 || meshIndex === 1 || meshIndex === 3
          ? shouldOrientateFacesTowardsY
            ? 'Y'
            : 'Z'
          : meshIndex === 5
            ? shouldBackFaceBeUpThroughXAxisRotation
              ? 'X'
              : 'Y'
            : 'default';
      const key = `${meshIndex}|${orientationVariant}|${
        isInvertedWinding ? 'ccw' : 'cw'
      }`;
      const cached = sharedStaticFaceGeometries.get(key);
      if (cached && cached.buffers !== null) {
        return cached;
      }
      const spec = CUBE_FACE_SPECS[meshIndex];
      const geometry = new PIXI3D.Geometry3D({
        positions: new Float32Array(spec.positions),
        normals: new Float32Array(spec.normals),
        uvs: computeNonRepeatingFaceUvs(
          meshIndex,
          shouldOrientateFacesTowardsY,
          shouldBackFaceBeUpThroughXAxisRotation
        ),
        colors: new Float32Array(16).fill(1),
        indices: new Uint16Array(
          isInvertedWinding ? CCW_QUAD_INDICES : CW_QUAD_INDICES
        ),
        dynamic: false,
      });
      sharedStaticFaceGeometries.set(key, geometry);
      return geometry;
    };

    /**
     * @param {number} meshIndex
     * @param {boolean} isInvertedWinding
     * @returns {PIXI3D.Geometry3D}
     */
    const createDynamicFaceGeometry = (meshIndex, isInvertedWinding) => {
      const spec = CUBE_FACE_SPECS[meshIndex];
      return new PIXI3D.Geometry3D({
        positions: new Float32Array(spec.positions),
        normals: new Float32Array(spec.normals),
        uvs: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
        colors: new Float32Array(16).fill(1),
        indices: new Uint16Array(
          isInvertedWinding ? CCW_QUAD_INDICES : CW_QUAD_INDICES
        ),
        dynamic: true,
      });
    };

    /**
     * @param {gd.ObjectConfiguration} objectConfiguration
     * @returns {string | null}
     */
    const getFirstVisibleFaceResourceName = (objectConfiguration) => {
      const object = gd.castObject(
        objectConfiguration,
        gd.ObjectJsImplementation
      );

      const orderedFaces = [
        ['frontFaceVisible', 'frontFaceResourceName'],
        ['backFaceVisible', 'backFaceResourceName'],
        ['leftFaceVisible', 'leftFaceResourceName'],
        ['rightFaceVisible', 'rightFaceResourceName'],
        ['topFaceVisible', 'topFaceResourceName'],
        ['bottomFaceVisible', 'bottomFaceResourceName'],
      ];

      for (const [
        faceVisibleProperty,
        faceResourceNameProperty,
      ] of orderedFaces) {
        if (object.content[faceVisibleProperty]) {
          const textureResource = object.content[faceResourceNameProperty];
          if (textureResource) return textureResource;
        }
      }

      return null;
    };

    /** @type {PIXI3D.FlatMaterial | null} */
    let transparentMaterial = null;
    /**
     * @returns {PIXI3D.FlatMaterial}
     */
    const getTransparentMaterial = () => {
      if (transparentMaterial && !transparentMaterial.destroyed) {
        return transparentMaterial;
      }
      const newTransparentMaterial = new PIXI3D.FlatMaterial({
        baseColor: [1, 1, 1],
        alpha: 0,
        alphaMode: 'mask',
        alphaCutoff: 1,
      });
      transparentMaterial = newTransparentMaterial;
      return newTransparentMaterial;
    };

    class RenderedCube3DObject2DInstance extends RenderedInstance {
      /** @type {number} */
      _defaultWidth;
      /** @type {number} */
      _defaultHeight;
      /** @type {number} */
      _defaultDepth;
      /** @type {number} */
      _centerX = 0;
      /** @type {number} */
      _centerY = 0;
      /**
       * The name of the resource that is rendered.
       * If no face is visible, this will be null.
       * @type {string | null | undefined}
       */
      _renderedResourceName = undefined;
      _renderFallbackObject = false;
      _lastFallbackWidth = NaN;
      _lastFallbackHeight = NaN;

      /**
       * @param {gd.Project} project
       * @param {gd.InitialInstance} instance
       * @param {gd.ObjectConfiguration} associatedObjectConfiguration
       * @param {PIXI.Container} pixiContainer
       * @param {PixiResourcesLoader} pixiResourcesLoader
       */
      constructor(
        project,
        instance,
        associatedObjectConfiguration,
        pixiContainer,
        pixiResourcesLoader
      ) {
        super(
          project,
          instance,
          associatedObjectConfiguration,
          pixiContainer,
          pixiResourcesLoader
        );
        const object = gd.castObject(
          this._associatedObjectConfiguration,
          gd.ObjectJsImplementation
        );
        this._defaultWidth = object.content.width;
        this._defaultHeight = object.content.height;
        this._defaultDepth = object.content.depth;

        this._pixiObject = new PIXI.Container();
        this._pixiFallbackObject = new PIXI.Graphics();
        this._pixiTexturedObject = new PIXI.Sprite(
          this._pixiResourcesLoader.getInvalidPIXITexture()
        );
        this._pixiObject.addChild(this._pixiTexturedObject);
        this._pixiObject.addChild(this._pixiFallbackObject);
        this._pixiContainer.addChild(this._pixiObject);
        this.updateTexture();
      }

      onRemovedFromScene() {
        if (this._wasDestroyed) return;
        super.onRemovedFromScene();
        // Keep textures because they are shared by all sprites.
        if (this._pixiObject) {
          this._pixiObject.destroy({
            children: true,
            context: true,
            texture: false,
          });
        }
      }

      /**
       * @param {gd.ObjectConfiguration} objectConfiguration
       * @returns {string | null}
       */
      static _getResourceNameToDisplay(objectConfiguration) {
        return getFirstVisibleFaceResourceName(objectConfiguration);
      }

      /**
       * @param {gd.Project} project
       * @param {ResourcesLoader} resourcesLoader
       * @param {gd.ObjectConfiguration} objectConfiguration
       * @returns {string}
       */
      static getThumbnail(project, resourcesLoader, objectConfiguration) {
        const textureResourceName =
          RenderedCube3DObject2DInstance._getResourceNameToDisplay(
            objectConfiguration
          );
        if (textureResourceName) {
          return resourcesLoader.getResourceFullUrl(
            project,
            textureResourceName,
            {}
          );
        }
        return 'JsPlatform/Extensions/3d_box.svg';
      }

      updateTextureIfNeeded() {
        const textureName =
          RenderedCube3DObject2DInstance._getResourceNameToDisplay(
            this._associatedObjectConfiguration
          );
        if (textureName === this._renderedResourceName) return;

        this.updateTexture();
      }

      updateTexture() {
        const textureName =
          RenderedCube3DObject2DInstance._getResourceNameToDisplay(
            this._associatedObjectConfiguration
          );

        if (!textureName) {
          this._renderFallbackObject = true;
          this._renderedResourceName = null;
        } else {
          const texture = this._pixiResourcesLoader.getPIXITexture(
            this._project,
            textureName
          );
          this._pixiTexturedObject.texture = texture;
          this._centerX = texture.frame.width / 2;
          this._centerY = texture.frame.height / 2;
          this._renderedResourceName = textureName;

          if (
            !texture.source ||
            texture.source.destroyed ||
            texture.source.width === 0 ||
            texture.source.height === 0
          ) {
            // Post pone texture update if texture is not loaded.
            texture.once('update', () => {
              if (this._wasDestroyed) return;

              this.updateTexture();
              this.updatePIXISprite();
            });
            return;
          }
        }
      }

      updatePIXISprite() {
        const width = this.getWidth();
        const height = this.getHeight();
        const objectTextureFrame = this._pixiTexturedObject.texture.frame;
        // In case the texture is not loaded yet, we don't want to crash.
        if (!objectTextureFrame) return;

        this._pixiTexturedObject.anchor.x =
          this._centerX / objectTextureFrame.width;
        this._pixiTexturedObject.anchor.y =
          this._centerY / objectTextureFrame.height;

        this._pixiTexturedObject.angle = this._instance.getAngle();
        const scaleX =
          (width / objectTextureFrame.width) *
          (this._instance.isFlippedX() ? -1 : 1);
        const scaleY =
          (height / objectTextureFrame.height) *
          (this._instance.isFlippedY() ? -1 : 1);
        this._pixiTexturedObject.scale.x = scaleX;
        this._pixiTexturedObject.scale.y = scaleY;

        this._pixiTexturedObject.position.x =
          this._instance.getX() +
          this._centerX * Math.abs(this._pixiTexturedObject.scale.x);
        this._pixiTexturedObject.position.y =
          this._instance.getY() +
          this._centerY * Math.abs(this._pixiTexturedObject.scale.y);
      }

      updateFallbackObject() {
        const width = this.getWidth();
        const height = this.getHeight();

        if (
          !Object.is(width, this._lastFallbackWidth) ||
          !Object.is(height, this._lastFallbackHeight)
        ) {
          this._lastFallbackWidth = width;
          this._lastFallbackHeight = height;
          this._pixiFallbackObject.clear();
          this._pixiFallbackObject
            .poly([
              -width / 2,
              -height / 2,
              width / 2,
              -height / 2,
              width / 2,
              height / 2,
              -width / 2,
              height / 2,
            ])
            .fill(0x0033ff)
            .stroke({ width: 1, color: 0xffd900, alpha: 1 });
        }

        this._pixiFallbackObject.position.x = this._instance.getX() + width / 2;
        this._pixiFallbackObject.position.y =
          this._instance.getY() + height / 2;
        this._pixiFallbackObject.angle = this._instance.getAngle();

        this._pixiFallbackObject.scale.x = this._instance.isFlippedX() ? -1 : 1;
        this._pixiFallbackObject.scale.y = this._instance.isFlippedY() ? -1 : 1;
      }

      update() {
        if (this._wasDestroyed) return;
        this.updateTextureIfNeeded();

        this._pixiFallbackObject.visible = this._renderFallbackObject;
        this._pixiTexturedObject.visible = !this._renderFallbackObject;

        if (this._renderFallbackObject) {
          this.updateFallbackObject();
        } else {
          this.updatePIXISprite();
        }
      }

      getDefaultWidth() {
        return this._defaultWidth;
      }

      getDefaultHeight() {
        return this._defaultHeight;
      }

      getDefaultDepth() {
        return this._defaultDepth;
      }

      getCenterX() {
        if (this._renderFallbackObject) {
          return this.getWidth() / 2;
        } else {
          return this._centerX * this._pixiTexturedObject.scale.x;
        }
      }

      getCenterY() {
        if (this._renderFallbackObject) {
          return this.getHeight() / 2;
        } else {
          return this._centerY * this._pixiTexturedObject.scale.y;
        }
      }
    }

    /**
     * @param {PIXI3D.BaseMaterial3D | undefined} material
     * @returns {{ width: number, height: number } | null}
     */
    const getMaterialTextureSize = (material) => {
      if (!material || !material.textures || !material.textures.baseColor) {
        return null;
      }
      const map = material.textures.baseColor;
      if (!map.width || !map.height) {
        return null;
      }
      return { width: map.width, height: map.height };
    };

    class RenderedCube3DObject3DInstance extends Rendered3DInstance {
      _defaultWidth = 1;
      _defaultHeight = 1;
      _defaultDepth = 1;
      _faceResourceNames = new Array(6).fill(null);
      _faceVisibilities = new Array(6).fill(null);
      _shouldRepeatTextureOnFace = new Array(6).fill(null);
      _tileScale = 1;
      _facesOrientation = 'Y';
      _backFaceUpThroughWhichAxisRotation = 'X';
      _shouldUseTransparentTexture = false;
      _materialType = '';
      _tint = '';
      /** @type {PIXI3D.Mesh3D[]} */
      _faceMeshes = [];
      /** @type {Array<PIXI3D.Geometry3D | null>} */
      _ownedFaceGeometries = [null, null, null, null, null, null];
      /** @type {[number, number, number]} */
      _normalizedTint = [1, 1, 1];
      _isTinted = false;
      _isInvertedWinding = false;
      _materialsUpdateCounter = 0;
      _lastPixiWidth = NaN;
      _lastPixiHeight = NaN;

      /**
       * @param {gd.Project} project
       * @param {gd.InitialInstance} instance
       * @param {gd.ObjectConfiguration} associatedObjectConfiguration
       * @param {PIXI.Container} pixiContainer
       * @param {PIXI3D.Container3D | null} container3D
       * @param {PixiResourcesLoader} pixiResourcesLoader
       */
      constructor(
        project,
        instance,
        associatedObjectConfiguration,
        pixiContainer,
        container3D,
        pixiResourcesLoader
      ) {
        super(
          project,
          instance,
          associatedObjectConfiguration,
          pixiContainer,
          container3D,
          pixiResourcesLoader
        );
        this._pixiObject = new PIXI.Graphics();
        this._pixiContainer.addChild(this._pixiObject);

        const cubeContainer = new PIXI3D.Container3D();
        this._faceMeshes = CUBE_FACE_SPECS.map((_spec, index) => {
          const geometry = getSharedStaticFaceGeometry(
            index,
            true,
            false,
            false
          );
          const mesh = new PIXI3D.Mesh3D({
            geometry,
            material: getTransparentMaterial(),
          });
          mesh.visible = false;
          cubeContainer.addChild(mesh);
          return mesh;
        });

        this._object3D = cubeContainer;
        if (this._container3D) {
          this._container3D.addChild(this._object3D);
        }

        this.update3DObject();
      }

      onRemovedFromScene() {
        if (this._wasDestroyed) return;
        super.onRemovedFromScene();
        if (this._pixiObject) {
          this._pixiObject.destroy();
        }
        if (this._object3D) {
          this._object3D.destroy({
            children: true,
            geometry: false,
            material: false,
          });
        }
        this._faceMeshes.length = 0;
        for (let i = 0; i < this._ownedFaceGeometries.length; i++) {
          const owned = this._ownedFaceGeometries[i];
          if (owned) {
            if (owned.buffers !== null) {
              owned.destroy(true);
            }
            this._ownedFaceGeometries[i] = null;
          }
        }
      }

      // The faces only become visible once their materials are assigned.
      _materialsReady = Promise.resolve();

      waitForGeometry() {
        return this._materialsReady;
      }

      async _update3DObjectMaterials() {
        const updateId = ++this._materialsUpdateCounter;
        /**
         * @param {gd.Project} project
         * @param {number} faceIndex
         */
        const getFaceMaterial = async (project, faceIndex) => {
          if (!this._faceVisibilities[faceIndex]) {
            return getTransparentMaterial();
          }

          return await this._pixiResourcesLoader.get3DMaterial(
            project,
            this._faceResourceNames[faceIndex],
            {
              forceBasicMaterial: this._materialType === 'Basic',
              useTransparentTexture: this._shouldUseTransparentTexture,
            }
          );
        };

        const materials = await Promise.all([
          getFaceMaterial(this._project, materialIndexToFaceIndex[0]),
          getFaceMaterial(this._project, materialIndexToFaceIndex[1]),
          getFaceMaterial(this._project, materialIndexToFaceIndex[2]),
          getFaceMaterial(this._project, materialIndexToFaceIndex[3]),
          getFaceMaterial(this._project, materialIndexToFaceIndex[4]),
          getFaceMaterial(this._project, materialIndexToFaceIndex[5]),
        ]);
        if (this._wasDestroyed || updateId !== this._materialsUpdateCounter) {
          return;
        }

        for (let materialIndex = 0; materialIndex < 6; materialIndex++) {
          const faceMesh = this._faceMeshes[materialIndex];
          const faceIndex = materialIndexToFaceIndex[materialIndex];
          faceMesh.material = this._faceVisibilities[faceIndex]
            ? materials[materialIndex]
            : getTransparentMaterial();
          faceMesh.visible = true;
        }

        this._updateTextureUvMapping();
      }

      /**
       * @param {number} meshIndex
       * @returns {boolean}
       */
      _needsDynamicGeometry(meshIndex) {
        const faceIndex = materialIndexToFaceIndex[meshIndex];
        return (
          this._isTinted ||
          (!!this._faceVisibilities[faceIndex] &&
            !!this._shouldRepeatTextureOnFace[faceIndex])
        );
      }

      /**
       * @param {PIXI3D.Geometry3D} geometry
       * @param {[number, number, number]} normalizedTint
       */
      _writeGeometryColor(geometry, normalizedTint) {
        const colorAttr = geometry.attributes.aColor;
        if (!colorAttr) return;
        const data = /** @type {Float32Array} */ (colorAttr.buffer.data);
        for (let i = 0; i < 4; i++) {
          const offset = i * 4;
          data[offset] = normalizedTint[0];
          data[offset + 1] = normalizedTint[1];
          data[offset + 2] = normalizedTint[2];
          data[offset + 3] = 1;
        }
        colorAttr.buffer.update();
      }

      /**
       * @param {number} meshIndex
       * @returns {{ geometry: PIXI3D.Geometry3D, isDynamic: boolean, switchedToDynamic: boolean }}
       */
      _ensureFaceGeometry(meshIndex) {
        const faceMesh = this._faceMeshes[meshIndex];
        if (!this._needsDynamicGeometry(meshIndex)) {
          const staticGeometry = getSharedStaticFaceGeometry(
            meshIndex,
            this._facesOrientation === 'Y',
            this._backFaceUpThroughWhichAxisRotation === 'X',
            this._isInvertedWinding
          );
          if (faceMesh.geometry !== staticGeometry) {
            faceMesh.geometry = staticGeometry;
          }
          const previousOwned = this._ownedFaceGeometries[meshIndex];
          if (previousOwned) {
            if (previousOwned.buffers !== null) {
              previousOwned.destroy(true);
            }
            this._ownedFaceGeometries[meshIndex] = null;
          }
          return {
            geometry: staticGeometry,
            isDynamic: false,
            switchedToDynamic: false,
          };
        }

        let owned = this._ownedFaceGeometries[meshIndex];
        let switchedToDynamic = false;
        if (!owned || owned.buffers === null) {
          owned = createDynamicFaceGeometry(meshIndex, this._isInvertedWinding);
          this._writeGeometryColor(owned, this._normalizedTint);
          this._ownedFaceGeometries[meshIndex] = owned;
          faceMesh.geometry = owned;
          switchedToDynamic = true;
        } else if (faceMesh.geometry !== owned) {
          faceMesh.geometry = owned;
        }
        return { geometry: owned, isDynamic: true, switchedToDynamic };
      }

      _updateTint() {
        const rgb = objectsRenderingService.hexNumberToRGBArray(
          objectsRenderingService.rgbOrHexToHexNumber(this._tint)
        );
        this._isTinted = rgb[0] !== 255 || rgb[1] !== 255 || rgb[2] !== 255;
        /** @type {[number, number, number]} */
        const normalizedTint = [
          PIXI3D.srgbToLinear(rgb[0] / 255),
          PIXI3D.srgbToLinear(rgb[1] / 255),
          PIXI3D.srgbToLinear(rgb[2] / 255),
        ];
        this._normalizedTint = normalizedTint;

        let anySwitchedToDynamic = false;
        for (let meshIndex = 0; meshIndex < 6; meshIndex++) {
          const { geometry, isDynamic, switchedToDynamic } =
            this._ensureFaceGeometry(meshIndex);
          if (isDynamic) {
            this._writeGeometryColor(geometry, normalizedTint);
            if (switchedToDynamic) {
              anySwitchedToDynamic = true;
            }
          }
        }
        if (anySwitchedToDynamic) {
          this._updateTextureUvMapping();
        }
      }

      /**
       * @param {gd.ObjectConfiguration} objectConfiguration
       * @returns {string | null}
       */
      static _getResourceNameToDisplay(objectConfiguration) {
        return getFirstVisibleFaceResourceName(objectConfiguration);
      }

      update3DObject() {
        const object = gd.castObject(
          this._associatedObjectConfiguration,
          gd.ObjectJsImplementation
        );
        const content = /** @type {gdjs.Cube3DObjectData['content']} */ (
          object.content
        );

        this._defaultWidth = content.width;
        this._defaultHeight = content.height;
        this._defaultDepth = content.depth;

        const width = this.getWidth();
        const height = this.getHeight();
        const depth = this.getDepth();

        this._object3D.position.set(
          this._instance.getX() + width / 2,
          this._instance.getY() + height / 2,
          this._instance.getZ() + depth / 2
        );

        setNodeRotationZYX(
          this._object3D,
          RenderedInstance.toRad(this._instance.getRotationX()),
          RenderedInstance.toRad(this._instance.getRotationY()),
          RenderedInstance.toRad(this._instance.getAngle())
        );

        for (let index = 0; index < this._faceMeshes.length; index++) {
          const mesh = this._faceMeshes[index];
          mesh.castShadow =
            content.isCastingShadow &&
            !!this._faceVisibilities[materialIndexToFaceIndex[index]];
          mesh.receiveShadow = content.isReceivingShadow;
        }

        let materialsDirty = false;
        let uvMappingDirty = false;
        let tintDirty = false;

        const shouldUseTransparentTexture =
          content.enableTextureTransparency || false;
        if (this._shouldUseTransparentTexture !== shouldUseTransparentTexture) {
          this._shouldUseTransparentTexture = shouldUseTransparentTexture;
          materialsDirty = true;
        }
        const materialType = content.materialType;
        if (this._materialType !== materialType) {
          this._materialType = materialType;
          materialsDirty = true;
        }
        const tint = content.tint || '255;255;255';
        if (this._tint !== tint) {
          this._tint = tint;
          tintDirty = true;
        }

        const faceResourceNames = [
          content.frontFaceResourceName,
          content.backFaceResourceName,
          content.leftFaceResourceName,
          content.rightFaceResourceName,
          content.topFaceResourceName,
          content.bottomFaceResourceName,
        ];
        if (
          this._faceResourceNames[0] !== faceResourceNames[0] ||
          this._faceResourceNames[1] !== faceResourceNames[1] ||
          this._faceResourceNames[2] !== faceResourceNames[2] ||
          this._faceResourceNames[3] !== faceResourceNames[3] ||
          this._faceResourceNames[4] !== faceResourceNames[4] ||
          this._faceResourceNames[5] !== faceResourceNames[5]
        ) {
          this._faceResourceNames = faceResourceNames;
          materialsDirty = true;
        }

        const faceVisibilities = [
          content.frontFaceVisible,
          content.backFaceVisible,
          content.leftFaceVisible,
          content.rightFaceVisible,
          content.topFaceVisible,
          content.bottomFaceVisible,
        ];
        if (
          this._faceVisibilities[0] !== faceVisibilities[0] ||
          this._faceVisibilities[1] !== faceVisibilities[1] ||
          this._faceVisibilities[2] !== faceVisibilities[2] ||
          this._faceVisibilities[3] !== faceVisibilities[3] ||
          this._faceVisibilities[4] !== faceVisibilities[4] ||
          this._faceVisibilities[5] !== faceVisibilities[5]
        ) {
          this._faceVisibilities = faceVisibilities;
          materialsDirty = true;
          uvMappingDirty = true;
        }

        const shouldRepeatTextureOnFace = [
          content.frontFaceResourceRepeat || false,
          content.backFaceResourceRepeat || false,
          content.leftFaceResourceRepeat || false,
          content.rightFaceResourceRepeat || false,
          content.topFaceResourceRepeat || false,
          content.bottomFaceResourceRepeat || false,
        ];
        if (
          this._shouldRepeatTextureOnFace[0] !== shouldRepeatTextureOnFace[0] ||
          this._shouldRepeatTextureOnFace[1] !== shouldRepeatTextureOnFace[1] ||
          this._shouldRepeatTextureOnFace[2] !== shouldRepeatTextureOnFace[2] ||
          this._shouldRepeatTextureOnFace[3] !== shouldRepeatTextureOnFace[3] ||
          this._shouldRepeatTextureOnFace[4] !== shouldRepeatTextureOnFace[4] ||
          this._shouldRepeatTextureOnFace[5] !== shouldRepeatTextureOnFace[5]
        ) {
          this._shouldRepeatTextureOnFace = shouldRepeatTextureOnFace;
          uvMappingDirty = true;
        }

        const tileScale = content.tileScale || 1;
        if (tileScale !== this._tileScale) {
          this._tileScale = tileScale;
          uvMappingDirty = true;
        }

        const backFaceUpThroughWhichAxisRotation =
          content.backFaceUpThroughWhichAxisRotation || 'X';
        if (
          backFaceUpThroughWhichAxisRotation !==
          this._backFaceUpThroughWhichAxisRotation
        ) {
          this._backFaceUpThroughWhichAxisRotation =
            backFaceUpThroughWhichAxisRotation;
          uvMappingDirty = true;
        }

        const facesOrientation = content.facesOrientation || 'Y';
        if (facesOrientation !== this._facesOrientation) {
          this._facesOrientation = facesOrientation;
          uvMappingDirty = true;
        }

        const scaleX = width * (this._instance.isFlippedX() ? -1 : 1);
        const scaleY = height * (this._instance.isFlippedY() ? -1 : 1);
        const scaleZ = depth * (this._instance.isFlippedZ() ? -1 : 1);
        if (
          scaleX !== this._object3D.scale.x ||
          scaleY !== this._object3D.scale.y ||
          scaleZ !== this._object3D.scale.z
        ) {
          this._object3D.scale.set(scaleX, scaleY, scaleZ);
          uvMappingDirty = true;
        }

        const shouldInvertWinding = scaleX * scaleY * scaleZ < 0;
        if (shouldInvertWinding !== this._isInvertedWinding) {
          this._isInvertedWinding = shouldInvertWinding;
          const targetIndices = shouldInvertWinding
            ? CCW_QUAD_INDICES
            : CW_QUAD_INDICES;
          for (let meshIndex = 0; meshIndex < 6; meshIndex++) {
            const owned = this._ownedFaceGeometries[meshIndex];
            if (owned && owned.buffers !== null) {
              owned.indexBuffer.data.set(targetIndices);
              owned.indexBuffer.update();
            } else {
              this._ensureFaceGeometry(meshIndex);
            }
          }
        }

        if (materialsDirty) {
          this._materialsReady = this._update3DObjectMaterials();
        }
        if (uvMappingDirty) this._updateTextureUvMapping();
        if (tintDirty) this._updateTint();
      }

      /**
       * Updates the UV mapping of each face geometry in order to repeat a material
       * over the different faces of the cube.
       */
      _updateTextureUvMapping() {
        const tileScale = this._tileScale || 1;
        const shouldOrientateFacesTowardsY = this._facesOrientation === 'Y';
        const objectScale = this._object3D.scale;

        for (let materialIndex = 0; materialIndex < 6; materialIndex++) {
          const { geometry, isDynamic } =
            this._ensureFaceGeometry(materialIndex);
          if (!isDynamic) {
            continue;
          }

          const faceMesh = this._faceMeshes[materialIndex];
          const faceIndex = materialIndexToFaceIndex[materialIndex];
          const shouldRepeatTexture =
            this._shouldRepeatTextureOnFace[faceIndex];
          if (shouldRepeatTexture && !this._faceVisibilities[faceIndex]) {
            continue;
          }
          const textureSize = shouldRepeatTexture
            ? getMaterialTextureSize(faceMesh.material)
            : { width: 1, height: 1 };
          if (!textureSize) {
            continue;
          }

          const pos = CUBE_FACE_SPECS[materialIndex].positions;
          const uvData = /** @type {Float32Array | null} */ (geometry.uvs);
          if (!uvData) {
            continue;
          }

          for (let indexOnFace = 0; indexOnFace < 4; indexOnFace++) {
            const px = pos[indexOnFace * 3];
            const py = pos[indexOnFace * 3 + 1];
            const pz = pos[indexOnFace * 3 + 2];

            let x = 0;
            let y = 0;
            switch (materialIndex) {
              case 0:
                // Right face
                if (shouldRepeatTexture) {
                  if (shouldOrientateFacesTowardsY) {
                    x = -(objectScale.z / textureSize.width) * (pz - 0.5);
                    y = -(objectScale.y / textureSize.height) * (py + 0.5);
                  } else {
                    x = -(objectScale.y / textureSize.width) * (py - 0.5);
                    y = (objectScale.z / textureSize.height) * (pz - 0.5);
                  }
                } else {
                  if (shouldOrientateFacesTowardsY) {
                    [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                  } else {
                    [x, y] =
                      noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ[
                        indexOnFace
                      ];
                  }
                }
                break;
              case 1:
                // Left face
                if (shouldRepeatTexture) {
                  if (shouldOrientateFacesTowardsY) {
                    x = (objectScale.z / textureSize.width) * (pz + 0.5);
                    y = -(objectScale.y / textureSize.height) * (py + 0.5);
                  } else {
                    x = (objectScale.y / textureSize.width) * (py + 0.5);
                    y = (objectScale.z / textureSize.height) * (pz - 0.5);
                  }
                } else {
                  if (shouldOrientateFacesTowardsY) {
                    [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                  } else {
                    [x, y] =
                      noRepeatTextureVertexIndexToUvMappingForLeftAndRightFacesTowardsZ[
                        indexOnFace
                      ];
                    x = 1 - x;
                    y = 1 - y;
                  }
                }
                break;
              case 2:
                // Bottom face
                if (shouldRepeatTexture) {
                  x = (objectScale.x / textureSize.width) * (px + 0.5);
                  y = (objectScale.z / textureSize.height) * (pz - 0.5);
                } else {
                  [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                }
                break;
              case 3:
                // Top face
                if (shouldRepeatTexture) {
                  if (shouldOrientateFacesTowardsY) {
                    x = (objectScale.x / textureSize.width) * (px + 0.5);
                    y = -(objectScale.z / textureSize.height) * (pz + 0.5);
                  } else {
                    x = -(objectScale.x / textureSize.width) * (px - 0.5);
                    y = (objectScale.z / textureSize.height) * (pz - 0.5);
                  }
                } else {
                  [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                  if (!shouldOrientateFacesTowardsY) {
                    x = 1 - x;
                    y = 1 - y;
                  }
                }
                break;
              case 4:
                // Front face
                if (shouldRepeatTexture) {
                  x = (objectScale.x / textureSize.width) * (px + 0.5);
                  y = -(objectScale.y / textureSize.height) * (py + 0.5);
                } else {
                  [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                }
                break;
              case 5: {
                // Back face
                const shouldBackFaceBeUpThroughXAxisRotation =
                  this._backFaceUpThroughWhichAxisRotation === 'X';

                if (shouldRepeatTexture) {
                  x =
                    (shouldBackFaceBeUpThroughXAxisRotation ? 1 : -1) *
                    (objectScale.x / textureSize.width) *
                    (px +
                      (shouldBackFaceBeUpThroughXAxisRotation ? 1 : -1) * 0.5);
                  y =
                    (shouldBackFaceBeUpThroughXAxisRotation ? 1 : -1) *
                    (objectScale.y / textureSize.height) *
                    (py +
                      (shouldBackFaceBeUpThroughXAxisRotation ? -1 : 1) * 0.5);
                } else {
                  [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
                  if (shouldBackFaceBeUpThroughXAxisRotation) {
                    x = 1 - x;
                    y = 1 - y;
                  }
                }
                break;
              }
              default:
                [x, y] = noRepeatTextureVertexIndexToUvMapping[indexOnFace];
            }
            if (shouldRepeatTexture && tileScale !== 1) {
              x /= tileScale;
              y /= tileScale;
            }
            uvData[indexOnFace * 2] = x;
            uvData[indexOnFace * 2 + 1] = y;
          }
          const uvAttr = geometry.attributes.aUV;
          if (uvAttr) {
            uvAttr.buffer.update();
          }
        }
      }

      updatePixiObject() {
        const width = this.getWidth();
        const height = this.getHeight();

        if (
          !Object.is(width, this._lastPixiWidth) ||
          !Object.is(height, this._lastPixiHeight)
        ) {
          this._lastPixiWidth = width;
          this._lastPixiHeight = height;
          this._pixiObject.clear();
          this._pixiObject
            .poly([
              -width / 2,
              -height / 2,
              width / 2,
              -height / 2,
              width / 2,
              height / 2,
              -width / 2,
              height / 2,
            ])
            .fill({ color: 0x999999, alpha: 0.2 });
        }

        this._pixiObject.position.x = this._instance.getX() + width / 2;
        this._pixiObject.position.y = this._instance.getY() + height / 2;
        this._pixiObject.angle = this._instance.getAngle();
      }

      update() {
        if (this._wasDestroyed) return;
        this.updatePixiObject();
        this.update3DObject();
      }

      getDefaultWidth() {
        return this._defaultWidth;
      }

      getDefaultHeight() {
        return this._defaultHeight;
      }

      getDefaultDepth() {
        return this._defaultDepth;
      }
    }

    objectsRenderingService.registerInstanceRenderer(
      'Scene3D::Cube3DObject',
      RenderedCube3DObject2DInstance
    );
    objectsRenderingService.registerInstance3DRenderer(
      'Scene3D::Cube3DObject',
      RenderedCube3DObject3DInstance
    );

    const epsilon = 1 / (1 << 16);

    class Model3DRendered2DInstance extends RenderedInstance {
      /** @type {number} */
      _defaultWidth;
      /** @type {number} */
      _defaultHeight;
      /** @type {number} */
      _defaultDepth;

      /** @type {[number | null, number | null, number | null]} */
      _originPoint;
      /** @type {[number | null, number | null, number | null]} */
      _centerPoint;

      /** @type {[number, number, number]} */
      _modelOriginPoint = [0, 0, 0];
      _lastPixiMinX = NaN;
      _lastPixiMinY = NaN;
      _lastPixiMaxX = NaN;
      _lastPixiMaxY = NaN;

      /**
       * @param {gd.Project} project
       * @param {gd.InitialInstance} instance
       * @param {gd.ObjectConfiguration} associatedObjectConfiguration
       * @param {PIXI.Container} pixiContainer
       * @param {PixiResourcesLoader} pixiResourcesLoader
       */
      constructor(
        project,
        instance,
        associatedObjectConfiguration,
        pixiContainer,
        pixiResourcesLoader
      ) {
        super(
          project,
          instance,
          associatedObjectConfiguration,
          pixiContainer,
          pixiResourcesLoader
        );
        const object = gd.castObject(
          this._associatedObjectConfiguration,
          gd.Model3DObjectConfiguration
        );

        this._defaultWidth = object.getWidth();
        this._defaultHeight = object.getHeight();
        this._defaultDepth = object.getDepth();
        const rotationX = object.getRotationX();
        const rotationY = object.getRotationY();
        const rotationZ = object.getRotationZ();
        const keepAspectRatio = object.shouldKeepAspectRatio();
        const modelResourceName = object.getModelResourceName();

        this._originPoint = getPointForLocation(object.getOriginLocation());
        this._centerPoint = getPointForLocation(object.getCenterLocation());

        // This renderer shows a placeholder for the object:
        this._pixiObject = new PIXI.Graphics();
        this._pixiContainer.addChild(this._pixiObject);

        this._pixiResourcesLoader
          .get3DModel(project, modelResourceName)
          .then((modelSource) => {
            if (this._wasDestroyed) return;
            const model3d = new PIXI3D.Model3D(modelSource);
            // Measure default origin/bounds using rotated model container.
            const rotatedNode = new PIXI3D.Container3D();
            rotatedNode.addChild(model3d);
            this._updateDefaultTransformation(
              rotatedNode,
              rotationX,
              rotationY,
              rotationZ,
              this._defaultWidth,
              this._defaultHeight,
              this._defaultDepth,
              keepAspectRatio
            );
            model3d.destroy({
              children: true,
              material: false,
              geometry: false,
            });
          })
          .catch((error) => {
            console.error(
              `Unable to display 3D model "${modelResourceName}".`,
              error
            );
          });
      }

      onRemovedFromScene() {
        if (this._wasDestroyed) return;
        super.onRemovedFromScene();
        if (this._pixiObject) {
          this._pixiObject.destroy({
            children: true,
            context: true,
            texture: false,
          });
        }
      }

      /**
       * @param {gd.Project} project
       * @param {ResourcesLoader} resourcesLoader
       * @param {gd.ObjectConfiguration} objectConfiguration
       * @returns {string}
       */
      static getThumbnail(project, resourcesLoader, objectConfiguration) {
        const modelResourceName = gd
          .castObject(objectConfiguration, gd.Model3DObjectConfiguration)
          .getModelResourceName();
        const previewUrl =
          resourcesLoader.getModel3DPreviewUrl &&
          resourcesLoader.getModel3DPreviewUrl(project, modelResourceName);
        return previewUrl || 'JsPlatform/Extensions/3d_model.svg';
      }

      getOriginX() {
        const originPoint = this.getOriginPoint();
        return this.getWidth() * originPoint[0];
      }

      getOriginY() {
        const originPoint = this.getOriginPoint();
        return this.getHeight() * originPoint[1];
      }

      getCenterX() {
        const centerPoint = this.getCenterPoint();
        return this.getWidth() * centerPoint[0];
      }

      getCenterY() {
        const centerPoint = this.getCenterPoint();
        return this.getHeight() * centerPoint[1];
      }

      getOriginPoint() {
        return [
          this._originPoint[0] === null
            ? this._modelOriginPoint[0]
            : this._originPoint[0],
          this._originPoint[1] === null
            ? this._modelOriginPoint[1]
            : this._originPoint[1],
          this._originPoint[2] === null
            ? this._modelOriginPoint[2]
            : this._originPoint[2],
        ];
      }

      getCenterPoint() {
        return [
          this._centerPoint[0] === null
            ? this._modelOriginPoint[0]
            : this._centerPoint[0],
          this._centerPoint[1] === null
            ? this._modelOriginPoint[1]
            : this._centerPoint[1],
          this._centerPoint[2] === null
            ? this._modelOriginPoint[2]
            : this._centerPoint[2],
        ];
      }

      /**
       * @param {PIXI3D.Container3D} rotatedNode
       * @param {number} rotationX
       * @param {number} rotationY
       * @param {number} rotationZ
       * @param {number} originalWidth
       * @param {number} originalHeight
       * @param {number} originalDepth
       * @param {boolean} keepAspectRatio
       */
      _updateDefaultTransformation(
        rotatedNode,
        rotationX,
        rotationY,
        rotationZ,
        originalWidth,
        originalHeight,
        originalDepth,
        keepAspectRatio
      ) {
        // These formulas are also used in:
        // - gdjs.Model3DRuntimeObject3DRenderer._updateDefaultTransformation
        // - Model3DEditor.modelSize
        setNodeRotationZYX(
          rotatedNode,
          (rotationX * Math.PI) / 180,
          (rotationY * Math.PI) / 180,
          (rotationZ * Math.PI) / 180
        );
        const boundingBox = computeNodeBoundingBox(rotatedNode);
        const shouldKeepModelOrigin =
          this._originPoint[0] === null ||
          this._originPoint[1] === null ||
          this._originPoint[2] === null;
        if (boundingBox.isEmpty()) {
          boundingBox.min.set(0, 0, 0);
          boundingBox.max.set(0, 0, 0);
        } else if (shouldKeepModelOrigin) {
          // Keep the origin as part of the model.
          // For instance, a model can be 1 face of a cube and we want to keep the
          // inside as part of the object even if it's just void.
          // It also avoids to have the origin outside of the object box.
          boundingBox.expandByPoint({
            x: this._originPoint[0] === null ? 0 : boundingBox.min.x,
            y: this._originPoint[1] === null ? 0 : boundingBox.min.y,
            z: this._originPoint[2] === null ? 0 : boundingBox.min.z,
          });
        }

        const modelWidth = boundingBox.max.x - boundingBox.min.x;
        const modelHeight = boundingBox.max.y - boundingBox.min.y;
        const modelDepth = boundingBox.max.z - boundingBox.min.z;
        this._modelOriginPoint[0] =
          modelWidth < epsilon ? 0 : -boundingBox.min.x / modelWidth;
        this._modelOriginPoint[1] =
          modelHeight < epsilon ? 0 : -boundingBox.min.y / modelHeight;
        this._modelOriginPoint[2] =
          modelDepth < epsilon ? 0 : -boundingBox.min.z / modelDepth;

        // The model is flipped on Y axis.
        this._modelOriginPoint[1] = 1 - this._modelOriginPoint[1];

        if (keepAspectRatio) {
          // Reduce the object dimensions to keep aspect ratio.
          const widthRatio =
            modelWidth < epsilon
              ? Number.POSITIVE_INFINITY
              : originalWidth / modelWidth;
          const heightRatio =
            modelHeight < epsilon
              ? Number.POSITIVE_INFINITY
              : originalHeight / modelHeight;
          const depthRatio =
            modelDepth < epsilon
              ? Number.POSITIVE_INFINITY
              : originalDepth / modelDepth;
          let scaleRatio = Math.min(widthRatio, heightRatio, depthRatio);
          if (!Number.isFinite(scaleRatio)) {
            scaleRatio = 1;
          }

          this._defaultWidth = scaleRatio * modelWidth;
          this._defaultHeight = scaleRatio * modelHeight;
          this._defaultDepth = scaleRatio * modelDepth;
        }
      }

      update() {
        if (this._wasDestroyed) return;
        const width = this.getWidth();
        const height = this.getHeight();
        const centerPoint = this.getCenterPoint();
        const centerX = width * centerPoint[0];
        const centerY = height * centerPoint[1];

        const minX = 0 - centerX;
        const minY = 0 - centerY;
        const maxX = width - centerX;
        const maxY = height - centerY;
        if (
          !Object.is(minX, this._lastPixiMinX) ||
          !Object.is(minY, this._lastPixiMinY) ||
          !Object.is(maxX, this._lastPixiMaxX) ||
          !Object.is(maxY, this._lastPixiMaxY)
        ) {
          this._lastPixiMinX = minX;
          this._lastPixiMinY = minY;
          this._lastPixiMaxX = maxX;
          this._lastPixiMaxY = maxY;
          this._pixiObject.clear();
          this._pixiObject
            .poly([minX, minY, maxX, minY, maxX, maxY, minX, maxY])
            .fill(0x0033ff);

          this._pixiObject.moveTo(minX, minY);
          this._pixiObject.lineTo(maxX, maxY);
          this._pixiObject.moveTo(maxX, minY);
          this._pixiObject.lineTo(minX, maxY);
          this._pixiObject.stroke({ width: 1, color: 0xffd900, alpha: 1 });
        }

        const originPoint = this.getOriginPoint();
        this._pixiObject.position.x =
          this._instance.getX() - width * (originPoint[0] - centerPoint[0]);
        this._pixiObject.position.y =
          this._instance.getY() - height * (originPoint[1] - centerPoint[1]);
        this._pixiObject.angle = this._instance.getAngle();
      }

      getDefaultWidth() {
        return this._defaultWidth;
      }

      getDefaultHeight() {
        return this._defaultHeight;
      }

      getDefaultDepth() {
        return this._defaultDepth;
      }
    }

    /**
     * @param {[number | null, number | null, number | null]} point1
     * @param {[number | null, number | null, number | null]} point2
     * @returns {boolean}
     */
    const isSamePoint = (point1, point2) => {
      if (!!point1 !== !!point2) return false;
      // At this point || or && doesn't matter and the type checking prefer ||.
      if (!point1 || !point2) return true;
      return (
        point1[0] === point2[0] &&
        point1[1] === point2[1] &&
        point1[2] === point2[2]
      );
    };

    /**
     * @param {string} location
     * @returns {[number | null, number | null, number | null]}
     */
    const getPointForLocation = (location) => {
      switch (location) {
        case 'ModelOrigin':
          return [null, null, null];
        case 'ObjectCenter':
          return [0.5, 0.5, 0.5];
        case 'CenteredOnZ':
          return [null, null, 0.5];
        case 'BottomCenterZ':
          return [0.5, 0.5, 0];
        case 'BottomCenterY':
          return [0.5, 1, 0.5];
        case 'TopLeft':
          return [0, 0, 0];
        default:
          return [null, null, null];
      }
    };

    class Model3DRendered3DInstance extends Rendered3DInstance {
      _defaultWidth = 1;
      _defaultHeight = 1;
      _defaultDepth = 1;
      _originalWidth = 1;
      _originalHeight = 1;
      _originalDepth = 1;
      _rotationX = 0;
      _rotationY = 0;
      _rotationZ = 0;
      _keepAspectRatio = false;
      /** @type {[number | null, number | null, number | null]} */
      _originPoint = [null, null, null];
      /** @type {[number | null, number | null, number | null]} */
      _centerPoint = [null, null, null];

      /** @type {[number, number, number]} */
      _modelOriginPoint = [0, 0, 0];

      /** @type {PIXI3D.Model3D | null} */
      _model3D = null;

      /** @type {PIXI3D.Container3D | null} */
      _modelGroup = null;

      /** @type {string | undefined} */
      _modelResourceName = undefined;
      _geometryReady = Promise.resolve();

      async waitForGeometry() {
        await this._geometryReady;
        if (this._geometryError) throw this._geometryError;
      }

      _winding = new objectsRenderingService.Model3DWinding(PIXI3D, {
        // The scene editor uses Pixi's WebGL shadow pass.
        shadowFrontFaceClockwise: true,
      });
      _lastPixiMinX = NaN;
      _lastPixiMinY = NaN;
      _lastPixiMaxX = NaN;
      _lastPixiMaxY = NaN;

      /**
       * @param {gd.Project} project
       * @param {gd.InitialInstance} instance
       * @param {gd.ObjectConfiguration} associatedObjectConfiguration
       * @param {PIXI.Container} pixiContainer
       * @param {PIXI3D.Container3D | null} container3D
       * @param {PixiResourcesLoader} pixiResourcesLoader
       */
      constructor(
        project,
        instance,
        associatedObjectConfiguration,
        pixiContainer,
        container3D,
        pixiResourcesLoader
      ) {
        super(
          project,
          instance,
          associatedObjectConfiguration,
          pixiContainer,
          container3D,
          pixiResourcesLoader
        );

        this._pixiObject = new PIXI.Graphics();
        this._pixiContainer.addChild(this._pixiObject);

        this._object3D = new PIXI3D.Container3D();
        if (this._container3D) {
          this._container3D.addChild(this._object3D);
        }
      }

      onRemovedFromScene() {
        if (this._wasDestroyed) return;
        super.onRemovedFromScene();
        this._disposeModel();
        if (this._object3D) {
          this._object3D.destroy({
            children: true,
            geometry: false,
            material: false,
            texture: false,
          });
        }
        this._modelGroup = null;
        if (this._pixiObject) {
          this._pixiObject.destroy();
        }
      }

      _disposeModel() {
        if (this._model3D) {
          this._model3D.destroy({ children: true });
          this._model3D = null;
        }
        this._winding.destroy();
      }

      getOriginX() {
        const originPoint = this.getOriginPoint();
        return this.getWidth() * originPoint[0];
      }

      getOriginY() {
        const originPoint = this.getOriginPoint();
        return this.getHeight() * originPoint[1];
      }

      getOriginZ() {
        const originPoint = this.getOriginPoint();
        return this.getDepth() * originPoint[2];
      }

      getCenterX() {
        const centerPoint = this.getCenterPoint();
        return this.getWidth() * centerPoint[0];
      }

      getCenterY() {
        const centerPoint = this.getCenterPoint();
        return this.getHeight() * centerPoint[1];
      }

      getCenterZ() {
        const centerPoint = this.getCenterPoint();
        return this.getDepth() * centerPoint[2];
      }

      getOriginPoint() {
        return [
          this._originPoint[0] === null
            ? this._modelOriginPoint[0]
            : this._originPoint[0],
          this._originPoint[1] === null
            ? this._modelOriginPoint[1]
            : this._originPoint[1],
          this._originPoint[2] === null
            ? this._modelOriginPoint[2]
            : this._originPoint[2],
        ];
      }

      getCenterPoint() {
        return [
          this._centerPoint[0] === null
            ? this._modelOriginPoint[0]
            : this._centerPoint[0],
          this._centerPoint[1] === null
            ? this._modelOriginPoint[1]
            : this._centerPoint[1],
          this._centerPoint[2] === null
            ? this._modelOriginPoint[2]
            : this._centerPoint[2],
        ];
      }

      _updateDefaultTransformation() {
        if (!this._model3D) {
          // Model is not ready - nothing to do.
          return;
        }

        this._model3D.removeFromParent();
        if (this._modelGroup) {
          this._modelGroup.removeFromParent();
        }

        // Separate stretched (scale + Y flip) and rotated/centered nodes to
        // preserve ZYX rotation order and avoid parent scale contamination.
        const stretchedNode = new PIXI3D.Container3D();
        const rotatedNode = new PIXI3D.Container3D();
        stretchedNode.addChild(rotatedNode);
        rotatedNode.addChild(this._model3D);
        this._modelGroup = stretchedNode;

        setNodeRotationZYX(
          rotatedNode,
          (this._rotationX * Math.PI) / 180,
          (this._rotationY * Math.PI) / 180,
          (this._rotationZ * Math.PI) / 180
        );
        const boundingBox = computeNodeBoundingBox(rotatedNode);

        const shouldKeepModelOrigin =
          this._originPoint[0] === null ||
          this._originPoint[1] === null ||
          this._originPoint[2] === null;
        if (boundingBox.isEmpty()) {
          boundingBox.min.set(0, 0, 0);
          boundingBox.max.set(0, 0, 0);
        } else if (shouldKeepModelOrigin) {
          // Keep the origin as part of the model.
          // For instance, a model can be 1 face of a cube and we want to keep the
          // inside as part of the object even if it's just void.
          // It also avoids to have the origin outside of the object box.
          boundingBox.expandByPoint({
            x: this._originPoint[0] === null ? 0 : boundingBox.min.x,
            y: this._originPoint[1] === null ? 0 : boundingBox.min.y,
            z: this._originPoint[2] === null ? 0 : boundingBox.min.z,
          });
        }

        const modelWidth = boundingBox.max.x - boundingBox.min.x;
        const modelHeight = boundingBox.max.y - boundingBox.min.y;
        const modelDepth = boundingBox.max.z - boundingBox.min.z;
        this._modelOriginPoint[0] =
          modelWidth < epsilon ? 0 : -boundingBox.min.x / modelWidth;
        this._modelOriginPoint[1] =
          modelHeight < epsilon ? 0 : -boundingBox.min.y / modelHeight;
        this._modelOriginPoint[2] =
          modelDepth < epsilon ? 0 : -boundingBox.min.z / modelDepth;

        // The model is flipped on Y axis.
        this._modelOriginPoint[1] = 1 - this._modelOriginPoint[1];

        // Center the model.
        const centerPoint = this._centerPoint;
        if (centerPoint[0] !== null) {
          rotatedNode.position.x = -(
            boundingBox.min.x +
            modelWidth * centerPoint[0]
          );
        }
        if (centerPoint[1] !== null) {
          // The model is flipped on Y axis.
          rotatedNode.position.y = -(
            boundingBox.min.y +
            modelHeight * (1 - centerPoint[1])
          );
        }
        if (centerPoint[2] !== null) {
          rotatedNode.position.z = -(
            boundingBox.min.z +
            modelDepth * centerPoint[2]
          );
        }

        // Stretch the model in a 1x1x1 cube and flip Y so net determinant with
        // the layer's Y-flipped container stays positive.
        const scaleX = modelWidth < epsilon ? 1 : 1 / modelWidth;
        const scaleY = modelHeight < epsilon ? 1 : 1 / modelHeight;
        const scaleZ = modelDepth < epsilon ? 1 : 1 / modelDepth;
        stretchedNode.scale.set(scaleX, -scaleY, scaleZ);

        if (this._keepAspectRatio) {
          // Reduce the object dimensions to keep aspect ratio.
          const widthRatio =
            modelWidth < epsilon
              ? Number.POSITIVE_INFINITY
              : this._originalWidth / modelWidth;
          const heightRatio =
            modelHeight < epsilon
              ? Number.POSITIVE_INFINITY
              : this._originalHeight / modelHeight;
          const depthRatio =
            modelDepth < epsilon
              ? Number.POSITIVE_INFINITY
              : this._originalDepth / modelDepth;
          const minScaleRatio = Math.min(widthRatio, heightRatio, depthRatio);
          if (!Number.isFinite(minScaleRatio)) {
            this._defaultWidth = this._originalWidth;
            this._defaultHeight = this._originalHeight;
            this._defaultDepth = this._originalDepth;
          } else {
            if (widthRatio === minScaleRatio) {
              this._defaultWidth = this._originalWidth;
              this._defaultHeight = Rendered3DInstance.applyRatio({
                oldReferenceValue: modelWidth,
                newReferenceValue: this._originalWidth,
                valueToApplyTo: modelHeight,
              });
              this._defaultDepth = Rendered3DInstance.applyRatio({
                oldReferenceValue: modelWidth,
                newReferenceValue: this._originalWidth,
                valueToApplyTo: modelDepth,
              });
            } else if (heightRatio === minScaleRatio) {
              this._defaultWidth = Rendered3DInstance.applyRatio({
                oldReferenceValue: modelHeight,
                newReferenceValue: this._originalHeight,
                valueToApplyTo: modelWidth,
              });

              this._defaultHeight = this._originalHeight;
              this._defaultDepth = Rendered3DInstance.applyRatio({
                oldReferenceValue: modelHeight,
                newReferenceValue: this._originalHeight,
                valueToApplyTo: modelDepth,
              });
            } else {
              this._defaultWidth = Rendered3DInstance.applyRatio({
                oldReferenceValue: modelDepth,
                newReferenceValue: this._originalDepth,
                valueToApplyTo: modelWidth,
              });
              this._defaultHeight = Rendered3DInstance.applyRatio({
                oldReferenceValue: modelDepth,
                newReferenceValue: this._originalDepth,
                valueToApplyTo: modelHeight,
              });
              this._defaultDepth = this._originalDepth;
            }
          }
        } else {
          this._defaultWidth = this._originalWidth;
          this._defaultHeight = this._originalHeight;
          this._defaultDepth = this._originalDepth;
        }

        this._object3D.addChild(stretchedNode);
      }

      update3DObject() {
        const object = gd.castObject(
          this._associatedObjectConfiguration,
          gd.Model3DObjectConfiguration
        );

        let defaultTransformationDirty = false;

        const originalWidth = object.getWidth();
        const originalHeight = object.getHeight();
        const originalDepth = object.getDepth();
        if (
          this._originalWidth !== originalWidth ||
          this._originalHeight !== originalHeight ||
          this._originalDepth !== originalDepth
        ) {
          this._originalWidth = originalWidth;
          this._originalHeight = originalHeight;
          this._originalDepth = originalDepth;
          defaultTransformationDirty = true;
        }

        const rotationX = object.getRotationX();
        const rotationY = object.getRotationY();
        const rotationZ = object.getRotationZ();
        if (
          this._rotationX !== rotationX ||
          this._rotationY !== rotationY ||
          this._rotationZ !== rotationZ
        ) {
          this._rotationX = rotationX;
          this._rotationY = rotationY;
          this._rotationZ = rotationZ;
          defaultTransformationDirty = true;
        }

        const keepAspectRatio = object.shouldKeepAspectRatio();
        if (this._keepAspectRatio !== keepAspectRatio) {
          this._keepAspectRatio = keepAspectRatio;
          defaultTransformationDirty = true;
        }

        const originPoint = getPointForLocation(object.getOriginLocation());
        if (!isSamePoint(originPoint, this._originPoint)) {
          this._originPoint = originPoint;
          defaultTransformationDirty = true;
        }

        const centerPoint = getPointForLocation(object.getCenterLocation());
        if (!isSamePoint(centerPoint, this._centerPoint)) {
          this._centerPoint = centerPoint;
          defaultTransformationDirty = true;
        }

        if (defaultTransformationDirty) this._updateDefaultTransformation();

        const modelResourceName = object.getModelResourceName();
        if (this._modelResourceName !== modelResourceName) {
          this._modelResourceName = modelResourceName;

          this._geometryError = null;
          this._geometryReady = this._pixiResourcesLoader
            .get3DModel(this._project, modelResourceName)
            .catch((error) => {
              if (this._modelResourceName === modelResourceName) {
                this._geometryError = error;
              }
              console.error(
                `Unable to display 3D model "${modelResourceName}".`,
                error
              );
              return this._pixiResourcesLoader.get3DModel(this._project, '');
            })
            .then((modelSource) => {
              if (
                this._wasDestroyed ||
                this._modelResourceName !== modelResourceName
              ) {
                return;
              }
              this._disposeModel();
              if (prepareSkinnedModelSource) {
                prepareSkinnedModelSource(modelSource, {
                  Buffer: PIXI.Buffer,
                  Geometry3D: PIXI3D.Geometry3D,
                });
              }
              const model = new PIXI3D.Model3D(modelSource);
              model.traverse((node) => {
                if (node instanceof PIXI3D.Mesh3D) {
                  node.castShadow = true;
                  node.receiveShadow = true;
                }
              });
              this._model3D = model;

              this._updateDefaultTransformation();
              this._winding.update(model);
            });
        }

        this._update3DObjectPosition();
        if (this._model3D) this._winding.update(this._model3D);
      }

      _update3DObjectPosition() {
        const width = this.getWidth();
        const height = this.getHeight();
        const depth = this.getDepth();

        const originPoint = this.getOriginPoint();
        const centerPoint = this.getCenterPoint();
        this._object3D.position.set(
          this._instance.getX() - width * (originPoint[0] - centerPoint[0]),
          this._instance.getY() - height * (originPoint[1] - centerPoint[1]),
          this._instance.getZ() - depth * (originPoint[2] - centerPoint[2])
        );

        setNodeRotationZYX(
          this._object3D,
          RenderedInstance.toRad(this._instance.getRotationX()),
          RenderedInstance.toRad(this._instance.getRotationY()),
          RenderedInstance.toRad(this._instance.getAngle())
        );

        const scaleX = width * (this._instance.isFlippedX() ? -1 : 1);
        const scaleY = height * (this._instance.isFlippedY() ? -1 : 1);
        const scaleZ = depth * (this._instance.isFlippedZ() ? -1 : 1);

        if (
          scaleX !== this._object3D.scale.x ||
          scaleY !== this._object3D.scale.y ||
          scaleZ !== this._object3D.scale.z
        ) {
          this._object3D.scale.set(scaleX, scaleY, scaleZ);
        }
      }

      updatePixiObject() {
        const width = this.getWidth();
        const height = this.getHeight();
        const centerPoint = this.getCenterPoint();
        const centerX = width * centerPoint[0];
        const centerY = height * centerPoint[1];

        const minX = 0 - centerX;
        const minY = 0 - centerY;
        const maxX = width - centerX;
        const maxY = height - centerY;
        if (
          !Object.is(minX, this._lastPixiMinX) ||
          !Object.is(minY, this._lastPixiMinY) ||
          !Object.is(maxX, this._lastPixiMaxX) ||
          !Object.is(maxY, this._lastPixiMaxY)
        ) {
          this._lastPixiMinX = minX;
          this._lastPixiMinY = minY;
          this._lastPixiMaxX = maxX;
          this._lastPixiMaxY = maxY;
          this._pixiObject.clear();
          this._pixiObject
            .poly([minX, minY, maxX, minY, maxX, maxY, minX, maxY])
            .fill({ color: 0x999999, alpha: 0.2 });
        }

        const originPoint = this.getOriginPoint();
        this._pixiObject.position.x =
          this._instance.getX() - width * (originPoint[0] - centerPoint[0]);
        this._pixiObject.position.y =
          this._instance.getY() - height * (originPoint[1] - centerPoint[1]);
        this._pixiObject.angle = this._instance.getAngle();
      }

      update() {
        if (this._wasDestroyed) return;
        this.updatePixiObject();
        this.update3DObject();
      }

      getDefaultWidth() {
        return this._defaultWidth;
      }

      getDefaultHeight() {
        return this._defaultHeight;
      }

      getDefaultDepth() {
        return this._defaultDepth;
      }
    }

    objectsRenderingService.registerInstanceRenderer(
      'Scene3D::Model3DObject',
      Model3DRendered2DInstance
    );

    objectsRenderingService.registerInstance3DRenderer(
      'Scene3D::Model3DObject',
      Model3DRendered3DInstance
    );
  },
};
