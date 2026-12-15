// Run the actual exported scripts in a fresh context without the 3D bundle.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const directory = path.resolve(
  __dirname,
  '../../../newIDE/app/resources/GDJS/Runtime/Extensions/3D'
);
const creators = new Map();
class EmptyFilter {}
const context = vm.createContext({
  gdjs: {
    PixiFiltersTools: {
      EmptyFilter,
      ViewSettingsFilter: class {},
      PostProcessingFilter: class {},
      registerFilterCreator(name, creator) {
        assert(!creators.has(name), name);
        creators.set(name, creator);
      },
    },
  },
});
for (const file of [
  'BrightnessAndContrastEffect',
  'HueAndSaturationEffect',
  'BloomEffect',
  'SSAOEffect',
  'ToneMappingEffect',
  'ExposureEffect',
  'ShadowSettings',
  'DirectionalLight',
  'HemisphereLight',
  'Skybox',
  'AmbientLight',
  'LinearFog',
  'ExponentialFog',
]) {
  const filename = path.join(directory, file + '.js');
  vm.runInContext(fs.readFileSync(filename, 'utf8'), context, { filename });
  const name = 'Scene3D::' + file.replace(/Effect$/, '');
  const creator = creators.get(name);
  assert(creator, name);
  assert(creator.makeFilter({}, { name }) instanceof EmptyFilter, name);
}
console.log(creators.size + ' effects registered and returned an empty filter.');
