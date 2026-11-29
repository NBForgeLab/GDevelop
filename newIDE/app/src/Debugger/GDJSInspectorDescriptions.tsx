import * as React from 'react';
import RuntimeObjectInspector from './Inspectors/RuntimeObjectInspector';
import VariablesContainerInspector from './Inspectors/VariablesContainerInspector';
import RuntimeSceneInspector from './Inspectors/RuntimeSceneInspector';
import {
  type GameData,
  type EditFunction,
  type CallFunction,
  isDebuggerJsonObject,
} from './DebuggerTypes';
import { isDebuggerVariablesContainer } from './Inspectors/DebuggerVariable';

export type { GameData, EditFunction, CallFunction };

export type InspectorDescriptionsGetter = (
  gameData: GameData
) => Array<InspectorDescription>;

export type InspectorDescription = {
  label: string;
  key: string | Array<string>;
  renderInspector: (
    gameData: GameData,
    arg1: {
      onCall: CallFunction;
      onEdit: EditFunction;
    }
  ) => React.ReactNode;
  getSubInspectors?: InspectorDescriptionsGetter;
  initiallyOpen?: boolean;
};

/**
 * Returns the list of inspectors, given the data coming from a GDJS RuntimeGame.
 * @param gdjsRuntimeGame
 */
export const getInspectorDescriptions = (
  gdjsRuntimeGame: GameData
): Array<InspectorDescription> => {
  return [
    {
      label: 'Global variables',
      key: '_variables',
      renderInspector: (gameData, { onCall, onEdit }) => (
        <VariablesContainerInspector
          variablesContainer={
            isDebuggerVariablesContainer(gameData) ? gameData : null
          }
          onCall={onCall}
          onEdit={onEdit}
        />
      ),
    },
    {
      label: 'Scenes',
      key: ['_sceneStack', '_stack'],
      renderInspector: () => null,
      initiallyOpen: true,
      getSubInspectors: (gdjsStack: GameData) => {
        if (!Array.isArray(gdjsStack)) return [];

        return gdjsStack
          .filter(isDebuggerJsonObject)
          .map((runtimeScene, index: number): InspectorDescription => ({
            label:
              typeof runtimeScene._name === 'string' ? runtimeScene._name : '',
            key: String(index),
            renderInspector: (gameData, { onCall, onEdit }) => (
              <RuntimeSceneInspector
                runtimeScene={gameData}
                onCall={onCall}
                onEdit={onEdit}
              />
            ),
            initiallyOpen: true,
            getSubInspectors: (sceneGameData: GameData) => [
              {
                label: 'Scene variables',
                key: `_variables`,
                renderInspector: (gameData, { onCall, onEdit }) => (
                  <VariablesContainerInspector
                    variablesContainer={
                      isDebuggerVariablesContainer(gameData) ? gameData : null
                    }
                    onCall={onCall}
                    onEdit={onEdit}
                  />
                ),
              },
              {
                label: 'Instances',
                key: `_instances`,
                renderInspector: () => null,
                initiallyOpen: true,
                getSubInspectors: (instances: GameData) => {
                  if (
                    !isDebuggerJsonObject(instances) ||
                    !isDebuggerJsonObject(instances.items)
                  )
                    return [];

                  const instancesItems = instances.items;
                  return Object.keys(instancesItems).reduce<
                    Array<InspectorDescription>
                  >((acc, objectName) => {
                    const objectInstances = instancesItems[objectName];
                    if (!Array.isArray(objectInstances)) return acc;

                    acc.push({
                      label: `${objectName} (${objectInstances.length})`,
                      key: ['items', objectName],
                      renderInspector: () => null,
                      getSubInspectors: (instancesList: GameData) =>
                        Array.isArray(instancesList)
                          ? instancesList
                              .filter(isDebuggerJsonObject)
                              .map(
                                (
                                  runtimeObject,
                                  objectIndex: number
                                ): InspectorDescription => {
                                  return {
                                    label: `#${String(runtimeObject.id)}`,
                                    key: String(objectIndex),
                                    renderInspector: (
                                      gameData,
                                      { onCall, onEdit }
                                    ) => (
                                      <RuntimeObjectInspector
                                        runtimeObject={gameData}
                                        onCall={onCall}
                                        onEdit={onEdit}
                                      />
                                    ),
                                  };
                                }
                              )
                          : [],
                    });
                    return acc;
                  }, []);
                },
              },
            ],
          }));
      },
    },
  ];
};
