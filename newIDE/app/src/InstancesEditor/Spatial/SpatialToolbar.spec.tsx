import * as React from 'react';
import renderer from 'react-test-renderer';
import { I18nProvider } from '@lingui/react';
import IconButton from '../../UI/IconButton';
import SpatialToolbar from './SpatialToolbar';

it('shows the original 3D icons and keeps camera and transform modes independent', () => {
  const onToolChange = jest.fn();
  const onCameraChange = jest.fn();
  const onFocus = jest.fn();
  const tree = renderer.create(
    <I18nProvider language="en" catalogs={{ en: { messages: {} } }}>
      <SpatialToolbar
        navigation={null}
        cameraSelected={false}
        tool="Rotate"
        freeCamera={false}
        onToolChange={onToolChange}
        onCameraChange={onCameraChange}
        onFocus={onFocus}
        canApply={false}
        onApply={jest.fn()}
        onExit={jest.fn()}
      />
    </I18nProvider>
  );
  const buttons = tree.root
    .findAllByType(IconButton)
    .filter((b) => b.props['aria-label'] !== 'Gizmo settings');
  expect(buttons.map((b) => b.props['aria-label'])).toEqual([
    'Free camera mode',
    'Orbit camera mode',
    'Move',
    'Rotate',
    'Scale',
    'Focus',
  ]);
  expect(buttons.map((b) => b.props['aria-pressed'])).toEqual([
    false,
    true,
    false,
    true,
    false,
    undefined,
  ]);
  buttons.forEach((b) =>
    expect(b.props.children.props.className).toContain('Icon')
  );
  buttons[0].props.onClick();
  buttons[4].props.onClick();
  buttons[5].props.onClick();
  expect(onCameraChange).toHaveBeenCalledWith(true);
  expect(onToolChange).toHaveBeenCalledWith('Scale');
  expect(onFocus).toHaveBeenCalledTimes(1);
  tree.unmount();
});
