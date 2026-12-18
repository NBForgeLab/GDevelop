import * as React from 'react';
import ChangelogDialog from './ChangelogDialog';
import PreferencesContext from '../Preferences/PreferencesContext';

let isChangelogDisplayedAtStartup = false;
export const wasChangelogDisplayedAtStartup = (): boolean =>
  isChangelogDisplayedAtStartup;

const ChangelogDialogContainer = (): React.ReactNode => {
  const { values, verifyIfIsNewVersion } = React.useContext(PreferencesContext);
  const [open, setOpen] = React.useState(false);

  // Checking the version persists it in PreferencesProvider. Do this after
  // commit, before other startup dialogs decide whether they may open.
  React.useLayoutEffect(() => {
    if (verifyIfIsNewVersion() && values.autoDisplayChangelog) {
      isChangelogDisplayedAtStartup = true;
      setOpen(true);
    }
  }, [verifyIfIsNewVersion, values.autoDisplayChangelog]);

  return <ChangelogDialog open={open} onClose={() => setOpen(false)} />;
};

export default ChangelogDialogContainer;
