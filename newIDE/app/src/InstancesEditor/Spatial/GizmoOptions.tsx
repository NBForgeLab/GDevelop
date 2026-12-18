import GDevelopThemeContext from '../../UI/Theme/GDevelopThemeContext';
import * as React from 'react';
import { Trans, t } from '@lingui/macro';
import { I18n } from '@lingui/react';
import Tune from '@material-ui/icons/Tune';
import Popover from '@material-ui/core/Popover';
import Button from '@material-ui/core/Button';
import IconButton from '../../UI/IconButton';
import type { Tool } from './Transform';

const key = 'GDevelop.spatialGizmo';
const defaults = { size: 100, local: false, center: true };
function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    return {
      size: Number.isFinite(saved.size)
        ? Math.min(160, Math.max(60, saved.size))
        : 100,
      local: saved.local === true,
      center: saved.center !== false,
    };
  } catch {
    return defaults;
  }
}
let settings = loadSettings();
const listeners = new Set<() => void>();
export const getGizmoSettings = () => settings;
export function subscribeGizmo(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function useGizmoSettings() {
  const [state, setState] = React.useState(getGizmoSettings);
  React.useEffect(() => subscribeGizmo(() => setState(settings)), []);
  return state;
}
function update(patch: Partial<typeof defaults>) {
  settings = { ...settings, ...patch };
  try {
    localStorage.setItem(key, JSON.stringify(settings));
  } catch {
    /* Session-only in restricted browsers. */
  }
  listeners.forEach((listener) => listener());
}
export default function GizmoOptions({
  tool,
  inspect,
}: {
  tool: Tool;
  inspect?: () => void;
}) {
  const theme = React.useContext(GDevelopThemeContext);
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const { local, center, size } = useGizmoSettings();
  const pair = (
    labels: React.ReactNode[],
    selected: boolean,
    onChange: (v: boolean) => void,
    disabled = false
  ) => (
    <div style={{ display: 'flex', gap: 4 }}>
      {labels.map((label, i) => (
        <Button
          key={i}
          disabled={disabled}
          style={{ flex: 1, textTransform: 'none' }}
          size="small"
          color={selected === !!i ? 'primary' : 'default'}
          variant={selected === !!i ? 'contained' : 'outlined'}
          aria-pressed={selected === !!i}
          onClick={() => onChange(!!i)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
  return (
    <I18n>
      {({ i18n }) => (
        <>
          <IconButton
            aria-label={i18n._(t`Gizmo settings`)}
            tooltip={i18n._(t`Gizmo settings`)}
            style={{ padding: 2, color: theme.text.color.primary }}
            onClick={(e) => setAnchor(e.currentTarget)}
          >
            <Tune fontSize="small" />
          </IconButton>
          <Popover
            open={!!anchor}
            anchorEl={anchor}
            onClose={() => setAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            transformOrigin={{ vertical: 'top', horizontal: 'center' }}
          >
            <div
              style={{
                padding: 16,
                width: 226,
                display: 'grid',
                gap: 10,
                fontSize: 13,
                fontFamily: 'system-ui, sans-serif',
              }}
            >
              <label style={{ display: 'grid', gap: 6 }}>
                <span>
                  <Trans>Gizmo size</Trans> · {size}%
                </span>
                <input
                  type="range"
                  style={{
                    accentColor: theme.iconButton.selectedBackgroundColor,
                    cursor: 'pointer',
                  }}
                  aria-label={i18n._(t`Gizmo size`)}
                  min={60}
                  max={160}
                  step={5}
                  value={size}
                  onChange={(e) => update({ size: +e.target.value })}
                />
              </label>
              {pair(
                [<Trans>Global</Trans>, <Trans>Local</Trans>],
                local || tool === 'Scale',
                (local) => update({ local }),
                tool === 'Scale'
              )}
              {tool === 'Scale' && (
                <small>
                  <Trans>Scale uses the object's local axes.</Trans>
                </small>
              )}
              {pair(
                [<Trans>Pivot</Trans>, <Trans>Center</Trans>],
                center,
                (center) => update({ center })
              )}
              {inspect && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    setAnchor(null);
                    inspect();
                  }}
                >
                  <Trans>Inspect at an angle</Trans>
                </Button>
              )}
              <small>
                <Trans>Hold Shift for precision. Esc cancels a drag.</Trans>
              </small>
              <Button size="small" onClick={() => update(defaults)}>
                <Trans>Reset to defaults</Trans>
              </Button>
            </div>
          </Popover>
        </>
      )}
    </I18n>
  );
}
