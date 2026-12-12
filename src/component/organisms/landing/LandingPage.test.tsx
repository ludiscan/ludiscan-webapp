import '@testing-library/jest-dom';
/** @jest-environment jsdom */
import { ThemeProvider } from '@emotion/react';
import { act, render, screen } from '@testing-library/react';

import { LandingPage } from './LandingPage';

import type { ReactNode } from 'react';

import { APP_INFO } from '@src/config/app';
import { LocaleProvider } from '@src/contexts/LocaleContext';
import { en } from '@src/locales/en';
import { ja } from '@src/locales/ja';
import themes from '@src/modeles/theme';
import { LANDING_LINKS } from '@src/utils/landing/pageConfig';
import { READOUT_LABELS, REDUCED_MOTION_QUERY, SAMPLE_PLAYERS } from '@src/utils/landing/sceneConfig';
import { createRecordingContext } from '@src/utils/landing/testContext';

const theme = themes.slateEmber.dark;
const CHAR_WIDTH = 6;
const CANVAS_SIZE = { width: 1280, height: 720 };

jest.mock('@src/hooks/useSharedTheme', () => ({
  useSharedTheme: () => ({ theme: jest.requireActual('@src/modeles/theme').default.slateEmber.dark }),
}));

class ObserverStub {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

let reducedMotion = false;
let requestFrame: jest.SpyInstance;
let cancelFrame: jest.SpyInstance;

function renderPage(children: ReactNode = <LandingPage />) {
  return render(
    <ThemeProvider theme={theme}>
      <LocaleProvider>{children}</LocaleProvider>
    </ThemeProvider>,
  );
}

beforeEach(() => {
  reducedMotion = false;
  localStorage.clear();
  window.ResizeObserver = ObserverStub as unknown as typeof ResizeObserver;
  window.IntersectionObserver = ObserverStub as unknown as typeof IntersectionObserver;
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: query === REDUCED_MOTION_QUERY && reducedMotion,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
  // getContext は種類ごとに型が分かれているので、2D 用の代役を返すために型を緩める
  (jest.spyOn(HTMLCanvasElement.prototype, 'getContext') as jest.SpyInstance).mockImplementation(() => {
    const { ctx } = createRecordingContext(CHAR_WIDTH);
    return Object.assign(ctx, { setTransform: jest.fn(), drawImage: jest.fn() }) as unknown as CanvasRenderingContext2D;
  });
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, 0, CANVAS_SIZE.width, CANVAS_SIZE.height));
  requestFrame = jest.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
  cancelFrame = jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('LandingPage', () => {
  it('shows the product name, a short description, and the entry links', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1, name: APP_INFO.name })).toBeInTheDocument();
    expect(screen.getByText(en.landing.description)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: en.landing.start })).toHaveAttribute('href', LANDING_LINKS.start);
    expect(screen.getByRole('link', { name: en.landing.login })).toHaveAttribute('href', LANDING_LINKS.login);
    screen.getAllByRole('link', { name: en.landing.docs }).forEach((link) => expect(link).toHaveAttribute('href', LANDING_LINKS.docs));
    screen.getAllByRole('link', { name: en.landing.github }).forEach((link) => {
      expect(link).toHaveAttribute('href', LANDING_LINKS.github);
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  it('follows the saved language', () => {
    localStorage.setItem('ludiscan-locale', 'ja');
    renderPage();
    expect(screen.getByText(ja.landing.description)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: ja.landing.start })).toBeInTheDocument();
  });

  it('shows a readout taken from the running sample', () => {
    const { container } = renderPage();
    const readout = container.querySelector('[aria-hidden="true"] p');
    expect(readout).toHaveTextContent(`${READOUT_LABELS.session}${READOUT_LABELS.sessionValue}`);
    expect(readout).toHaveTextContent(`${READOUT_LABELS.players}${SAMPLE_PLAYERS.length}`);
    expect(readout).toHaveTextContent(new RegExp(`${READOUT_LABELS.events}\\d+`));
  });

  it('keeps the background animating, and stops it when the page goes away', () => {
    const { unmount } = renderPage();
    expect(requestFrame).toHaveBeenCalled();
    unmount();
    expect(cancelFrame).toHaveBeenCalled();
  });

  it('pauses the animation while the tab is hidden', () => {
    renderPage();
    const hidden = jest.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(cancelFrame).toHaveBeenCalled();
    requestFrame.mockClear();
    hidden.mockReturnValue(false);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(requestFrame).toHaveBeenCalled();
  });

  it('draws a still picture when the OS asks for reduced motion', () => {
    reducedMotion = true;
    renderPage();
    expect(requestFrame).not.toHaveBeenCalled();
  });
});
