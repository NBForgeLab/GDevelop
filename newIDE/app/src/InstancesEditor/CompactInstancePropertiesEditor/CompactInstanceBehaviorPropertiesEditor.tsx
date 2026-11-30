import * as React from 'react';
import { ColumnStackLayout } from '../../UI/Layout';
import { Trans } from '@lingui/macro';
import { type Schema } from '../../PropertiesEditor/PropertiesEditorSchema';
import { CompactPropertiesEditorByVisibility } from '../../CompactPropertiesEditor/CompactPropertiesEditorByVisibility';
import propertiesMapToSchema from '../../PropertiesEditor/PropertiesMapToSchema';
import { useForceRecompute } from '../../Utils/UseForceUpdate';
import { type CompactInstanceBehaviorPropertiesEditorProps } from './CompactInstanceBehaviorPropertiesEditorProps';

export const styles = {
  icon: {
    fontSize: 18,
  },
};

export const getPropertyValue = (
  behavior: gdBehavior,
  propertyName: string,
  initialInstance: gdInitialInstance
): string => {
  const behaviorName = behavior.getName();
  if (
    initialInstance.hasBehaviorOverridingNamed(behaviorName) &&
    initialInstance
      .getBehaviorOverriding(behaviorName)
      .hasPropertyValue(propertyName)
  ) {
    const behaviorOverriding =
      initialInstance.getBehaviorOverriding(behaviorName);
    return behaviorOverriding.getProperties().get(propertyName).getValue();
  }
  return behavior.getProperties().get(propertyName).getValue();
};

export const updateProperty = (
  project: gdProject,
  behavior: gdBehavior,
  propertyName: string,
  value: string,
  initialInstance: gdInitialInstance
): void => {
  const behaviorName = behavior.getName();
  const behaviorOverriding = initialInstance.hasBehaviorOverridingNamed(
    behaviorName
  )
    ? initialInstance.getBehaviorOverriding(behaviorName)
    : initialInstance.addNewBehaviorOverriding(
        project,
        behavior.getTypeName(),
        behaviorName
      );
  const behaviorProperties = behavior.getProperties();
  const inheritedValue = behaviorProperties.has(propertyName)
    ? behaviorProperties.get(propertyName).getValue()
    : null;
  if (inheritedValue === value) {
    behaviorOverriding.removeProperty(propertyName);
  } else {
    behaviorOverriding.updateProperty(propertyName, value);
  }
};

export const CompactInstanceBehaviorPropertiesEditor = ({
  project,
  behaviorMetadata,
  object,
  layersContainer,
  instancesAndBehaviors,
  onBehaviorUpdated,
  resourceManagementProps,
}: CompactInstanceBehaviorPropertiesEditorProps): React.ReactNode => {
  const [schemaRecomputeTrigger, forceRecomputeSchema] = useForceRecompute();

  const propertiesSchema: Schema<{
    behavior: gdBehavior;
    initialInstance: gdInitialInstance;
  }> = React.useMemo(() => {
    if (schemaRecomputeTrigger) {
      // schemaRecomputeTrigger allows to invalidate the schema when required.
    }
    if (instancesAndBehaviors.length === 0) {
      return [];
    }
    const behaviorProperties =
      instancesAndBehaviors[0].behavior.getProperties();
    return propertiesMapToSchema<{
      behavior: gdBehavior;
      initialInstance: gdInitialInstance;
    }>({
      properties: behaviorProperties,
      defaultValueProperties: behaviorProperties,
      getPropertyValue: ({ behavior, initialInstance }, propertyName: string) =>
        getPropertyValue(behavior, propertyName, initialInstance),
      onUpdateProperty: (
        { behavior, initialInstance },
        propertyName: string,
        value: string
      ) => {
        updateProperty(project, behavior, propertyName, value, initialInstance);
      },
      object,
      layersContainer,
      visibility: 'All',
      showcaseNonDefaultValues: true,
      hideResourceProperties: true,
      shouldDisabledFieldsWithMixedValues: false,
      propertyGroups: behaviorMetadata.getPropertyGroups(),
    });
  }, [
    schemaRecomputeTrigger,
    instancesAndBehaviors,
    object,
    layersContainer,
    project,
    behaviorMetadata,
  ]);

  return (
    <ColumnStackLayout expand noMargin noOverflowParent>
      <CompactPropertiesEditorByVisibility
        project={project}
        object={object}
        schema={propertiesSchema}
        instances={instancesAndBehaviors}
        onInstancesModified={onBehaviorUpdated}
        resourceManagementProps={resourceManagementProps}
        placeholder={<Trans>Nothing to configure for this behavior.</Trans>}
        customizeBasicSchema={null}
        onRefreshAllFields={forceRecomputeSchema}
      />
    </ColumnStackLayout>
  );
};
