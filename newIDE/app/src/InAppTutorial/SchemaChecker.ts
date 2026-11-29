import { isPlainRecord } from '../Utils/SafeExtractor';

const editorIdentifiers = [
  'Scene',
  'EventsSheet',
  'Home',
  'ExternalEvents',
  'ExternalLayout',
  'Extension',
  'Resources',
];

const topLevelKeys = [
  'id',
  'flow',
  'editorSwitches',
  'endDialog',
  'availableLocales',
];
const flowStepKeys = [
  'elementToHighlightId',
  'id',
  'isTriggerFlickering',
  'isCheckpoint',
  'deprecated',
  'nextStepTrigger',
  'shortcuts',
  'dialog',
  'mapProjectData',
  'tooltip',
  'skippable',
  'isOnClosableDialog',
  'interactsWithCanvas',
  'disableBlockingLayer',
];
export const checkInAppTutorialFileJsonSchema = (
  object: unknown
): Array<string> => {
  if (!isPlainRecord(object)) {
    return ['Top level value must be an object.'];
  }
  const errors: Array<string> = [];
  topLevelKeys.forEach((topLevelKey) => {
    if (!object[topLevelKey]) {
      errors.push(`Top level key ${topLevelKey} missing in file.`);
    }
  });
  if (object.id !== undefined && typeof object.id !== 'string') {
    errors.push('Top level key id must be a string.');
  }
  if (object.editorSwitches !== undefined) {
    if (!isPlainRecord(object.editorSwitches)) {
      errors.push('Top level key editorSwitches must be an object.');
    } else {
      const editorSwitches = object.editorSwitches;
      Object.keys(editorSwitches).forEach((editorSwitchKey) => {
        const editorSwitch = editorSwitches[editorSwitchKey];
        if (
          !isPlainRecord(editorSwitch) ||
          typeof editorSwitch.editor !== 'string' ||
          !editorSwitch.editor
        ) {
          errors.push(
            `Editor switch ${editorSwitchKey} doesn't have editor key.`
          );
          return;
        }
        if (!editorIdentifiers.includes(editorSwitch.editor)) {
          errors.push(
            `Editor switch ${editorSwitchKey} with identifier ${editorSwitch.editor} unknown.`
          );
        }
      });
    }
  }
  if (object.flow !== undefined) {
    if (!Array.isArray(object.flow)) {
      errors.push('Top level key flow must be an array.');
    } else {
      object.flow.forEach((step, index) => {
        if (!isPlainRecord(step)) {
          errors.push(`Flow step at index ${index} must be an object.`);
          return;
        }
        const stepKeys = Object.keys(step);
        const unknownStepKeys = stepKeys.filter(
          (stepKey) => !flowStepKeys.includes(stepKey)
        );
        if (unknownStepKeys.length) {
          const stepId =
            typeof step.id === 'string' && step.id ? step.id : 'unknown';
          errors.push(
            `Flow step with id ${stepId} at index ${index} has unknown key(s) ${unknownStepKeys.join(',')})`
          );
        }
      });
    }
  }
  return errors;
};
