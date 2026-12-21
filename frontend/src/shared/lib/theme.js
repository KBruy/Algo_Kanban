// Ten sam klucz czyta skrypt w index.html
const THEME_KEY = 'algo_kanban_theme';

export const isDarkTheme = () =>
  document.documentElement.classList.contains('dark');

export function setDarkTheme(isDark) {
  document.documentElement.classList.toggle('dark', isDark);
  localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
}
