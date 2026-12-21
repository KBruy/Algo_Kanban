import { useState } from 'react';

import { MoonIcon } from '@/shared/icons/MoonIcon';
import { SunIcon } from '@/shared/icons/SunIcon';
import { isDarkTheme, setDarkTheme } from '@/shared/lib/theme';
import { Switch } from '@/shared/ui/Switch';

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(isDarkTheme);

  function changeTheme(dark) {
    setDarkTheme(dark);
    setIsDark(dark);
  }

  return (
    <Switch label="Ciemny motyw" checked={isDark} onChange={changeTheme}>
      {isDark ? (
        <MoonIcon className="size-4" />
      ) : (
        <SunIcon className="size-4" />
      )}
    </Switch>
  );
}
