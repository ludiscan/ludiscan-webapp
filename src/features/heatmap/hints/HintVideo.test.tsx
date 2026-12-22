import '@testing-library/jest-dom';
/** @jest-environment jsdom */
import { render, screen, waitFor } from '@testing-library/react';

import { HintVideo } from './HintVideo';

import { REDUCED_MOTION_QUERY } from '@src/utils/landing/sceneConfig';

const SRC = '/heatmap/sample.mp4';
const LABEL = 'ヒントの動画';

let reducedMotion = false;

function renderVideo(play: jest.Mock): HTMLVideoElement {
  jest.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play);
  render(<HintVideo src={SRC} label={LABEL} />);
  return screen.getByLabelText<HTMLVideoElement>(LABEL);
}

describe('HintVideo', () => {
  beforeEach(() => {
    reducedMotion = false;
    window.matchMedia = jest.fn((query: string) => ({ matches: query === REDUCED_MOTION_QUERY && reducedMotion }) as MediaQueryList);
  });

  afterEach(() => jest.restoreAllMocks());

  test('スマホでも自動再生される条件（音なし・その場で再生）で、繰り返し再生すること', () => {
    const play = jest.fn().mockResolvedValue(undefined);
    const video = renderVideo(play);

    expect(play).toHaveBeenCalledTimes(1);
    expect(video).toHaveAttribute('src', SRC);
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveAttribute('muted');
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video.controls).toBe(false);
  });

  test('自動再生を断られたら、操作ボタンを出すこと', async () => {
    const video = renderVideo(jest.fn().mockRejectedValue(new DOMException('blocked', 'NotAllowedError')));

    await waitFor(() => expect(video.controls).toBe(true));
  });

  test('読み込みの途中で止まっただけなら、操作ボタンを出さないこと', async () => {
    const play = jest.fn().mockRejectedValue(new DOMException('aborted', 'AbortError'));
    const video = renderVideo(play);

    await waitFor(() => expect(play).toHaveBeenCalled());
    expect(video.controls).toBe(false);
  });

  test('動きを減らす設定なら、自動で再生せずに操作ボタンを出すこと', () => {
    reducedMotion = true;
    const play = jest.fn();
    const video = renderVideo(play);

    expect(play).not.toHaveBeenCalled();
    expect(video.autoplay).toBe(false);
    expect(video.controls).toBe(true);
  });
});
