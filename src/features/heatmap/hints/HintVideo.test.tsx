import '@testing-library/jest-dom';
/** @jest-environment jsdom */
import { render, screen, waitFor } from '@testing-library/react';

import { HintVideo } from './HintVideo';

const SRC = '/heatmap/sample.mp4';
const LABEL = 'ヒントの動画';

function renderVideo(play: () => Promise<void>): HTMLVideoElement {
  jest.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play);
  render(<HintVideo src={SRC} label={LABEL} />);
  return screen.getByLabelText<HTMLVideoElement>(LABEL);
}

describe('HintVideo', () => {
  afterEach(() => jest.restoreAllMocks());

  test('スマホでも自動再生される条件（音なし・その場で再生）で、繰り返し再生すること', () => {
    const video = renderVideo(() => Promise.resolve());

    expect(video).toHaveAttribute('src', SRC);
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('muted');
    expect(video.muted).toBe(true);
    expect(video.autoplay).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.controls).toBe(false);
  });

  test('自動再生を断られたら、操作ボタンを出すこと', async () => {
    const video = renderVideo(() => Promise.reject(new DOMException('blocked', 'NotAllowedError')));

    await waitFor(() => expect(video.controls).toBe(true));
  });

  test('読み込みの途中で止まっただけなら、操作ボタンを出さないこと', async () => {
    const play = jest.fn(() => Promise.reject(new DOMException('aborted', 'AbortError')));
    const video = renderVideo(play);

    await waitFor(() => expect(play).toHaveBeenCalled());
    expect(video.controls).toBe(false);
  });
});
