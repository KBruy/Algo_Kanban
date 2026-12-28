// Główny pasek widać tylko podczas przewijania; znika po `delay` ms bezruchu
export function fadeMainScrollbar(delay = 600) {
  const root = document.documentElement;
  let timer;

  window.addEventListener(
    'scroll',
    () => {
      root.classList.add('is-scrolling');
      clearTimeout(timer);
      timer = setTimeout(() => root.classList.remove('is-scrolling'), delay);
    },
    { passive: true },
  );
}
