import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CaseSensitive, RotateCcw, X } from 'lucide-react';

import {
  DEFAULT_FONT_SIZE,
  MIN_FONT_SIZE,
  MAX_FONT_SIZE,
  FONT_SIZE_STEP,
} from '../hooks/useFontSize';

import type { FontSize } from '../hooks/useFontSize';

interface FontSizeSelectorProps {
  fontSize: FontSize;
  onFontSizeChange: (size: FontSize) => void;
}

export function FontSizeSelector({
  fontSize,
  onFontSizeChange,
}: FontSizeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const [position, setPosition] = useState({
    left: 12,
    top: 12,
    width: 280,
    maxHeight: 300,
  });

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const panel = panelRef.current;
    if (!isOpen || !button || !panel) return;
    const place = () => {
      const anchor = button.getBoundingClientRect();
      if (anchor.bottom < 0 || anchor.top > window.innerHeight) {
        setIsOpen(false);
        return;
      }
      const width = Math.min(280, window.innerWidth - 24);
      const below = Math.max(0, window.innerHeight - anchor.bottom - 20);
      const above = Math.max(0, anchor.top - 20);
      const height = panel.scrollHeight + 2;
      const useBelow = below >= Math.min(height, 240) || below >= above;
      const maxHeight = useBelow ? below : above;
      const next = {
        width,
        left: Math.max(
          12,
          Math.min(anchor.right - width, window.innerWidth - width - 12),
        ),
        top: useBelow
          ? anchor.bottom + 8
          : Math.max(12, anchor.top - 8 - Math.min(height, maxHeight)),
        maxHeight,
      };
      setPosition((previous) =>
        Object.keys(next).every(
          (key) =>
            previous[key as keyof typeof next] ===
            next[key as keyof typeof next],
        )
          ? previous
          : next,
      );
    };
    place();
    const frame = requestAnimationFrame(() => {
      panel.querySelector<HTMLInputElement>('input[type="range"]')?.focus();
    });
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(place);
    observer?.observe(panel);
    const header = button.closest('[data-app-header]');
    if (header) observer?.observe(header);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !panelRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);

      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  return (
    <div ref={dropdownRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Adjust text size"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        title="Adjust text size"
        onClick={() => setIsOpen((previous) => !previous)}
        className="flex min-h-[44px] min-w-[44px]
          items-center justify-center rounded-lg
          text-slate-600 transition-colors
          hover:bg-slate-100
          focus-visible:outline-2
          focus-visible:outline-blue-700
          dark:text-slate-300
          dark:hover:bg-slate-800"
      >
        <CaseSensitive className="h-6 w-6" />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={panelRef}
            id={panelId}
            role="region"
            aria-label="Text size controls"
            data-text-size-popover
            style={position}
            onKeyDown={(event) => {
              if (event.key !== 'Tab') return;
              const controls = [
                ...event.currentTarget.querySelectorAll<HTMLElement>(
                  'button,input',
                ),
              ];
              const target = event.shiftKey ? controls[0] : controls.at(-1);
              if (document.activeElement !== target) return;
              event.preventDefault();
              setIsOpen(false);
              if (event.shiftKey) buttonRef.current?.focus();
              else {
                const pageControls = [
                  ...document.querySelectorAll<HTMLElement>(
                    'a[href],button,input,select,textarea,[tabindex="0"]',
                  ),
                ].filter(
                  (element) =>
                    !panelRef.current?.contains(element) &&
                    element.getClientRects().length &&
                    !element.closest('[inert]') &&
                    !element.matches(':disabled'),
                );
                const next =
                  pageControls[pageControls.indexOf(buttonRef.current!) + 1];
                (next || buttonRef.current)?.focus();
              }
            }}
            className="fixed z-[60] overflow-y-auto
            rounded-xl border border-slate-200
            bg-white p-4 shadow-lg
            dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="font-size-slider"
                className="text-sm font-semibold
                text-slate-900 dark:text-white"
              >
                Text size
              </label>

              <span
                className="text-sm font-semibold
                text-[#002D72] dark:text-sky-400"
              >
                {fontSize}%
              </span>
              <button
                type="button"
                aria-label="Close text size"
                onClick={() => {
                  setIsOpen(false);
                  buttonRef.current?.focus();
                }}
                className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p
              className="mb-4 mt-1 text-xs
            text-slate-500 dark:text-slate-400"
            >
              Adjust text for comfortable reading.
            </p>

            {/* Font size slider */}
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="text-xs font-semibold">
                A
              </span>

              <input
                id="font-size-slider"
                type="range"
                min={MIN_FONT_SIZE}
                max={MAX_FONT_SIZE}
                step={FONT_SIZE_STEP}
                value={fontSize}
                aria-valuetext={`${fontSize}%`}
                onChange={(event) =>
                  onFontSizeChange(Number(event.target.value))
                }
                className="min-w-0 flex-1 cursor-pointer
                accent-[#002D72] dark:accent-sky-400"
              />

              <span aria-hidden="true" className="text-xl font-semibold">
                A
              </span>
            </div>

            <div
              className="mt-1 flex justify-between
            text-xs text-slate-500 dark:text-slate-400"
            >
              <span>{MIN_FONT_SIZE}%</span>
              <span>{MAX_FONT_SIZE}%</span>
            </div>

            <div
              className="mt-4 border-t border-slate-200
            pt-3 dark:border-slate-700"
            >
              <button
                type="button"
                onClick={() => onFontSizeChange(DEFAULT_FONT_SIZE)}
                className="flex w-full items-center
                justify-center gap-2 rounded-lg py-2
                text-xs font-medium text-slate-600
                hover:bg-slate-100
                dark:text-slate-300
                dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3 w-3" />
                Reset to default
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
