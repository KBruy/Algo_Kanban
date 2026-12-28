import { useEffect, useRef, useState } from 'react';

import { EdgeFade } from '@/shared/animations/EdgeFade';
import { ScrollThumb } from '@/shared/ui/ScrollThumb';

// po tylu ms bez przewijania pasek wraca do ledwo widocznego
const QUIET_DELAY = 600;

// Przewijanie w poziomie z własnym paskiem (systemowy jest ukryty, bo np.
// Firefox na macOS chowa go całkiem) i cieniowaniem po stronie, gdzie jest więcej treści
export function HorizontalScroll({ children }) {
  const ref = useRef(null);
  const timer = useRef(null);
  const [view, setView] = useState({ size: 1, offset: 0 });
  const [scrolling, setScrolling] = useState(false);
  const [dragging, setDragging] = useState(false);

  function update() {
    const el = ref.current;
    const hidden = el.scrollWidth - el.clientWidth;
    setView({
      size: el.clientWidth / el.scrollWidth,
      offset: hidden > 0 ? el.scrollLeft / hidden : 0,
    });
  }

  function handleScroll() {
    update();
    setScrolling(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setScrolling(false), QUIET_DELAY);
  }

  // przeciąganie paska: przesunięcie myszy przeliczone na przesunięcie treści
  function startDrag(event) {
    const el = ref.current;
    const startX = event.clientX;
    const startLeft = el.scrollLeft;
    const scale = el.scrollWidth / el.clientWidth;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);

    function move(e) {
      el.scrollLeft = startLeft + (e.clientX - startX) * scale;
    }
    function stop(e) {
      e.currentTarget.removeEventListener('pointermove', move);
      e.currentTarget.removeEventListener('pointerup', stop);
      setDragging(false);
    }
    event.currentTarget.addEventListener('pointermove', move);
    event.currentTarget.addEventListener('pointerup', stop);
  }

  // szerokość zmienia się też bez przewijania, np. po schowaniu paska kategorii
  useEffect(() => {
    const observer = new ResizeObserver(update);
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      clearTimeout(timer.current);
    };
  }, []);

  const overflowing = view.size < 1;

  // pb-1.5 to miejsce na pasek: 12px nad nim (pb-3 treści) i 12px pod nim (padding panelu)
  return (
    <div className="relative pb-1.5">
      <div
        ref={ref}
        onScroll={handleScroll}
        className="scrollbar-hidden overflow-x-auto"
      >
        <div className="pb-3">{children}</div>
      </div>
      <EdgeFade side="left" visible={view.offset > 0} />
      <EdgeFade side="right" visible={overflowing && view.offset < 0.999} />
      {overflowing && (
        <ScrollThumb
          size={view.size}
          offset={view.offset}
          active={scrolling || dragging}
          onPointerDown={startDrag}
        />
      )}
    </div>
  );
}
