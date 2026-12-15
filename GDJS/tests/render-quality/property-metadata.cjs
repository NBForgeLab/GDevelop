// Run the same extension declarations as the editor, without parsing their JS.
const path = require('node:path');
const { createRequire } = require('node:module');
const fromEditor = createRequire(
  path.resolve(__dirname, '../../../newIDE/app/package.json')
);
async function main() {
  const gd = await fromEditor('libGD.js-for-tests-only')();
  const effects = [];
  for (const [folder, expected] of [
    ['3D', 13],
    ['Effects', 35],
  ]) {
    const source = require('../../../Extensions/' + folder + '/JsExtension.js');
    const extension = source.createExtension((text) => text, gd);
    try {
      const names = extension.getExtensionEffectTypes().toJSArray();
      if (names.length !== expected)
        throw Error('Review effect coverage for ' + folder);
      for (const name of names) {
        const props = extension.getEffectMetadata(name).getProperties();
        const properties = props
          .keys()
          .toJSArray()
          .map((key) => {
            const p = props.get(key);
            const choices = p.getChoices();
            return {
              key,
              type: p.getType().toLowerCase(),
              value: p.getValue(),
              choices: Array.from({ length: choices.size() }, (_, i) =>
                choices.at(i).getValue()
              ),
            };
          });
        effects.push({ name, properties });
      }
    } finally {
      extension.delete();
    }
  }
  process.stdout.write(JSON.stringify(effects));
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
