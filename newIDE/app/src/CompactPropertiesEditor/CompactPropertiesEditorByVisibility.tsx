import * as React from 'react';
import { type ResourceManagementProps } from '../ResourcesList/ResourceSource';
import CompactPropertiesEditor from '.';
import FlatButton from '../UI/FlatButton';
import { ColumnStackLayout } from '../UI/Layout';
import { Trans } from '@lingui/macro';
import ChevronArrowTop from '../UI/CustomSvgIcons/ChevronArrowTop';
import ChevronArrowRight from '../UI/CustomSvgIcons/ChevronArrowRight';
import Text from '../UI/Text';
import { Line } from '../UI/Grid';
import {
  type Schema,
  type Instances,
  type Field,
  type FieldVisibility,
} from '../PropertiesEditor/PropertiesEditorSchema';
import { type UnsavedChanges } from '../MainFrame/UnsavedChangesContext';
import { hasSchemaAnyProperty } from '../PropertiesEditor/PropertiesEditorByVisibility';

export const styles = {
  icon: {
    fontSize: 18,
  },
};

const fieldVisibilitiesByPriority: Array<FieldVisibility | ''> = [
  'basic',
  'advanced',
  'deprecated',
  '',
];

const mergeFieldVisibility = (
  visibility: FieldVisibility | '',
  otherVisibility: FieldVisibility | ''
) =>
  fieldVisibilitiesByPriority[
    Math.min(
      fieldVisibilitiesByPriority.indexOf(visibility),
      fieldVisibilitiesByPriority.indexOf(otherVisibility)
    )
  ];

const getFieldVisibility = <TInstance,>(
  field: Field<TInstance>
): FieldVisibility | '' => {
  if ('children' in field) {
    let visibility: FieldVisibility | '' = '';
    for (const child of field.children) {
      visibility = mergeFieldVisibility(visibility, getFieldVisibility(child));
      if (visibility === 'basic') {
        return visibility;
      }
    }
    return visibility;
  } else if ('visibility' in field && field.visibility) {
    return field.visibility || 'basic';
  }
  return '';
};

export const filterSchema = <TInstance,>(
  source: Schema<TInstance>,
  visibility: FieldVisibility
): Schema<TInstance> => {
  const destination: Schema<TInstance> = [];
  for (const field of source) {
    if ('children' in field) {
      const children = filterSchema(field.children, visibility);
      if (children.length > 0) {
        destination.push({ ...field, children });
      }
    } else if (
      'valueType' in field &&
      typeof field.getValue === 'function' &&
      typeof field.setValue === 'function'
    ) {
      if ((getFieldVisibility(field) || 'basic') === visibility) {
        destination.push(field);
      }
    } else {
      destination.push(field);
    }
  }
  return destination;
};

export const isAnyPropertyModified = <TInstance,>(
  schema: Schema<TInstance>,
  instances: Instances<TInstance>
): boolean => {
  for (const field of schema) {
    if ('children' in field) {
      if (isAnyPropertyModified(field.children, instances)) {
        return true;
      }
    }
    if (
      !('valueType' in field) ||
      !field.getValue ||
      !field.setValue ||
      field.defaultValue === undefined ||
      field.defaultValue === null
    ) {
      continue;
    }
    const getValue = field.getValue;
    const defaultValue = field.defaultValue;
    if (instances.some((instance) => getValue(instance) !== defaultValue)) {
      return true;
    }
  }
  return false;
};

export const CompactCollapsibleAdvancedSection = ({
  children,
  uncollapsedByDefault,
}: {
  children?: React.ReactNode;
  uncollapsedByDefault?: boolean;
}): React.ReactNode => {
  const [showAdvancedOptions, setShowAdvancedOptions] =
    React.useState(uncollapsedByDefault);
  return showAdvancedOptions ? (
    <ColumnStackLayout noMargin expand>
      {children}
      <FlatButton
        fullWidth
        primary
        leftIcon={<ChevronArrowTop style={styles.icon} />}
        label={<Trans>Show less</Trans>}
        onClick={() => {
          setShowAdvancedOptions(false);
        }}
      />
    </ColumnStackLayout>
  ) : (
    <FlatButton
      fullWidth
      primary
      leftIcon={<ChevronArrowRight style={styles.icon} />}
      label={<Trans>Show more</Trans>}
      onClick={() => {
        setShowAdvancedOptions(true);
      }}
    />
  );
};

export const CompactPropertiesEditorByVisibility = <TInstance,>({
  onInstancesModified,
  instances,
  schema,
  placeholder,
  renderExtraDescriptionText,
  unsavedChanges,
  project,
  object,
  resourceManagementProps,
  preventWrap,
  removeSpacers,
  customizeBasicSchema,
  onRefreshAllFields,
}: {
  onInstancesModified?: (instances: Instances<TInstance>) => void;
  schema: Schema<TInstance>;
  instances: Instances<TInstance>;
  preventWrap?: boolean;
  removeSpacers?: boolean;
  customizeBasicSchema?:
    ((schema: Schema<TInstance>) => Schema<TInstance>) | null;
  placeholder: React.ReactNode;
  onRefreshAllFields: () => void;
  // If set, render the "extra" description content from fields
  // (see getExtraDescription).
  renderExtraDescriptionText?: (extraDescription: string) => string;
  unsavedChanges?: UnsavedChanges | null;
  // Optional context:
  project?: gdProject | null;
  object?: gdObject | null;
  resourceManagementProps?: ResourceManagementProps | null;
}): React.ReactNode => {
  const basicPropertiesSchema = React.useMemo(() => {
    const basicSchema = filterSchema(schema, 'basic');
    return customizeBasicSchema
      ? customizeBasicSchema(basicSchema)
      : basicSchema;
  }, [schema, customizeBasicSchema]);

  const advancedPropertiesSchema = React.useMemo(
    () => filterSchema(schema, 'advanced'),
    [schema]
  );
  const hasAdvancedProperties = advancedPropertiesSchema.length > 0;

  const hasAnyProperty = React.useMemo(
    () => hasSchemaAnyProperty(basicPropertiesSchema) || hasAdvancedProperties,
    [basicPropertiesSchema, hasAdvancedProperties]
  );

  const areAdvancedPropertiesExpandedByDefault = React.useMemo(
    () => isAnyPropertyModified(advancedPropertiesSchema, instances),
    [instances, advancedPropertiesSchema]
  );

  return (
    <ColumnStackLayout expand noMargin noOverflowParent>
      {!hasAnyProperty && (
        <Line justifyContent="center" expand>
          <Text size="body2" color="secondary" align="center" noMargin>
            {placeholder}
          </Text>
        </Line>
      )}
      {hasAnyProperty && (
        <CompactPropertiesEditor
          project={project}
          schema={basicPropertiesSchema}
          instances={instances}
          onInstancesModified={onInstancesModified}
          resourceManagementProps={resourceManagementProps}
          onRefreshAllFields={onRefreshAllFields}
          renderExtraDescriptionText={renderExtraDescriptionText}
          unsavedChanges={unsavedChanges}
        />
      )}
      {hasAdvancedProperties && (
        <CompactCollapsibleAdvancedSection
          uncollapsedByDefault={areAdvancedPropertiesExpandedByDefault}
        >
          <CompactPropertiesEditor
            project={project}
            schema={advancedPropertiesSchema}
            instances={instances}
            onInstancesModified={onInstancesModified}
            resourceManagementProps={resourceManagementProps}
            onRefreshAllFields={onRefreshAllFields}
            renderExtraDescriptionText={renderExtraDescriptionText}
            unsavedChanges={unsavedChanges}
          />
        </CompactCollapsibleAdvancedSection>
      )}
    </ColumnStackLayout>
  );
};
