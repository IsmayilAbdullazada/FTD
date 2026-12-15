import { useLayoutEffect, useRef } from 'react';

/** Keep page and floating controls clear of the navigation's rendered height. */
export function useMobileNavigationHeight() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const root = document.documentElement;
    const measure = () => {
      root.style.setProperty(
        '--app-mobile-nav-height',
        `${node.getBoundingClientRect().height}px`,
      );
    };
    measure();
    const observer =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(measure);
    observer?.observe(node);
    window.addEventListener('resize', measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      root.style.removeProperty('--app-mobile-nav-height');
    };
  }, []);
  return ref;
}
