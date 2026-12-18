// @ts-check
/// <reference path="../JsExtensionTypes.d.ts" />

/** @type {ExtensionModule} */
module.exports = {
  createExtension: function (_, gd) {
    const extension = new gd.PlatformExtension();
    const group = _('3D raycasting');
    const icon = 'res/conditions/3d_box.svg';
    const file = 'Extensions/Raycast3D/Raycast3D.js';
    extension
      .setExtensionInformation(
        'Raycast3D',
        group,
        _(
          'Pick the closest visible mesh along a ray and read the intersection point, distance and surface normal.'
        ),
        'GDevelop contributors',
        'MIT'
      )
      .setShortDescription(_('Pick the closest 3D object along a ray.'))
      .setDimension('3D')
      .setCategory('General');
    extension.addInstructionOrExpressionGroupMetadata(group).setIcon(icon);
    const origin = [_('Origin X'), _('Origin Y'), _('Origin Z')];
    const limit = _('Maximum distance in scene units');
    /**
     * @param {string} name
     * @param {string} title
     * @param {string} sentence
     * @param {string[]} parameters
     * @param {string} fn
     */
    const condition = (name, title, sentence, parameters, fn) => {
      const metadata = extension
        .addCondition(
          name,
          title,
          _(
            'Test only the objects picked by previous conditions. Pick the nearest visible 3D object hit by the ray. Invert the condition to check that the ray hits nothing. A miss preserves the selection and the last intersection.'
          ),
          sentence,
          group,
          icon,
          icon
        )
        .addCodeOnlyParameter('currentScene', '')
        .addParameter('objectList', _('Objects to test'), '', false);
      for (const label of parameters)
        metadata.addParameter('expression', label, '', false);
      metadata.setFunctionName('gdjs.raycast3d.' + fn).addIncludeFile(file);
    };
    condition(
      'RaycastWithAngle',
      _('Cast a ray from a position and angles'),
      _(
        'Pick _PARAM1_ from (_PARAM2_, _PARAM3_, _PARAM4_) at angle _PARAM5_° and elevation _PARAM6_° up to _PARAM7_ units'
      ),
      [
        ...origin,
        _('Angle in the XY plane (degrees)'),
        _('Elevation towards positive Z (degrees)'),
        limit,
      ],
      'withAngle'
    );
    condition(
      'RaycastBetweenPositions',
      _('Cast a ray between two points'),
      _(
        'Pick _PARAM1_ between (_PARAM2_, _PARAM3_, _PARAM4_) and (_PARAM5_, _PARAM6_, _PARAM7_)'
      ),
      [...origin, _('Target X'), _('Target Y'), _('Target Z')],
      'betweenPositions'
    );
    condition(
      'RaycastFromCameraCenter',
      _('Cast a ray from the center of the camera'),
      _('Pick _PARAM1_ at the center of the camera up to _PARAM2_ units'),
      [limit],
      'fromCameraCenter'
    );
    condition(
      'RaycastFromCameraPoint',
      _('Cast a ray through a point on the screen'),
      _(
        'Pick _PARAM1_ at screen ratios (_PARAM2_, _PARAM3_) up to _PARAM4_ units'
      ),
      [
        _('Horizontal ratio (0 left, 1 right)'),
        _('Vertical ratio (0 top, 1 bottom)'),
        limit,
      ],
      'fromCameraPoint'
    );
    condition(
      'RaycastFromCameraCursor',
      _('Cast a ray through the cursor or touch'),
      _('Pick _PARAM1_ under the cursor or touch up to _PARAM2_ units'),
      [limit],
      'fromCameraCursor'
    );
    extension
      .addExpressionAndCondition(
        'number',
        'Distance',
        _('Distance to the last 3D intersection'),
        _('the distance to the last 3D intersection'),
        _('the distance to the last 3D intersection'),
        group,
        icon
      )
      .addCodeOnlyParameter('currentScene', '')
      .useStandardParameters('number', gd.ParameterOptions.makeNewOptions())
      .setFunctionName('gdjs.raycast3d.distance')
      .setIncludeFile(file);
    const expressions = [
      [
        'IntersectionX',
        _('X coordinate of the last 3D intersection'),
        'intersectionX',
      ],
      [
        'IntersectionY',
        _('Y coordinate of the last 3D intersection'),
        'intersectionY',
      ],
      [
        'IntersectionZ',
        _('Z coordinate of the last 3D intersection'),
        'intersectionZ',
      ],
      ['NormalX', _('X component of the last 3D surface normal'), 'normalX'],
      ['NormalY', _('Y component of the last 3D surface normal'), 'normalY'],
      ['NormalZ', _('Z component of the last 3D surface normal'), 'normalZ'],
    ];
    for (const [name, title, fn] of expressions) {
      extension
        .addExpression(
          name,
          title,
          _('Returns zero before the first hit in this scene.'),
          group,
          icon
        )
        .addCodeOnlyParameter('currentScene', '')
        .setFunctionName('gdjs.raycast3d.' + fn)
        .setIncludeFile(file);
    }
    return extension;
  },
  runExtensionSanityTests: function () {
    return [];
  },
};
