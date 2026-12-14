import React from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest';
import { FloatingChatbotAssistant } from './FloatingChatbotAssistant';
import { knowledgeApi } from '../api/knowledgeApi';
vi.mock('../api/knowledgeApi', () => ({
  knowledgeApi: { chatWithAssistant: vi.fn() },
}));
const originalScroll = Object.getOwnPropertyDescriptor(
  HTMLElement.prototype,
  'scrollIntoView',
);
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: vi.fn(),
  });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
afterAll(() => {
  if (originalScroll)
    Object.defineProperty(
      HTMLElement.prototype,
      'scrollIntoView',
      originalScroll,
    );
  else Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});
test.each(['', 'Allow extra time and offer familiar choices.'])(
  'guide responses show one introduction and preserve generated answer %j',
  async (answer) => {
    vi.mocked(knowledgeApi.chatWithAssistant).mockResolvedValue({
      answer,
      citedResources: [
        {
          id: 'guide-one',
          title: 'Daily routines',
          page: 2,
          url: '/resources/routines.pdf#page=2',
        },
      ],
    });
    render(
      <FloatingChatbotAssistant
        isOpen
        onClose={vi.fn()}
        onToggle={vi.fn()}
        onCreateDiscussion={vi.fn()}
      />,
    );
    fireEvent.change(
      screen.getByPlaceholderText('Ask a care partner question…'),
      { target: { value: 'Help with daily routines' } },
    );
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    const intro = "You may find what you're looking for on these guide pages";
    expect(await screen.findByText(intro)).toBeTruthy();
    expect(screen.getAllByText(intro)).toHaveLength(1);
    expect(
      screen.queryByText(
        'Here are relevant pages from the care guides. Review the source documents for details.',
      ),
    ).toBeNull();
    expect(screen.getByRole('link', { name: 'PDF' }).getAttribute('href')).toBe(
      '/resources/routines.pdf#page=2',
    );
    if (answer) expect(screen.getByText(answer)).toBeTruthy();
  },
);

test('full-screen companion isolates background focus and adapts when the viewport widens', () => {
  let mobile = true;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return mobile;
    },
    addEventListener: (_event: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_event: string, listener: () => void) =>
      listeners.delete(listener),
  }));
  const onClose = vi.fn();
  try {
    render(
      <>
        <button>Background navigation</button>
        <FloatingChatbotAssistant
          isOpen
          onClose={onClose}
          onToggle={vi.fn()}
          onCreateDiscussion={vi.fn()}
        />
      </>,
    );
    const dialog = screen.getByRole('dialog');
    const background = screen.getByRole('button', {
      name: 'Background navigation',
      hidden: true,
    });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(background.inert).toBe(true);
    expect(document.activeElement).toBe(dialog);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    act(() => {
      mobile = false;
      listeners.forEach((listener) => listener());
    });
    expect(dialog.getAttribute('aria-modal')).toBe('false');
    expect(Boolean(background.inert)).toBe(false);
  } finally {
    cleanup();
    vi.unstubAllGlobals();
  }
});

test('short-screen launcher moves into the header and restores focus there after closing', () => {
  let short = true;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return short;
    },
    addEventListener: (_event: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_event: string, listener: () => void) =>
      listeners.delete(listener),
  }));
  function Example() {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <div id="care-companion-header-slot" />
        <FloatingChatbotAssistant
          isOpen={open}
          onToggle={() => setOpen((value) => !value)}
          onClose={() => setOpen(false)}
          onCreateDiscussion={vi.fn()}
        />
      </>
    );
  }
  try {
    render(<Example />);
    const trigger = screen.getByRole('button', {
      name: 'Open Care Companion',
    });
    expect(trigger.closest('#care-companion-header-slot')).toBeTruthy();
    trigger.focus();
    fireEvent.click(trigger);
    expect(screen.getByRole('dialog').getAttribute('aria-modal')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.activeElement).toBe(trigger);
    act(() => {
      short = false;
      listeners.forEach((listener) => listener());
    });
    expect(
      screen
        .getByRole('button', { name: 'Open Care Companion' })
        .closest('#care-companion-header-slot'),
    ).toBeNull();
  } finally {
    cleanup();
    vi.unstubAllGlobals();
  }
});
