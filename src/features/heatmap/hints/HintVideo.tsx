import styled from '@emotion/styled';
import { useEffect, useRef, useState } from 'react';

import type { FC } from 'react';

import { REDUCED_MOTION_QUERY } from '@src/utils/landing/sceneConfig';

export type HintVideoProps = {
  className?: string;
  src: string;
  label: string;
};

/**
 * 音なしで自動再生を繰り返すヒント動画。
 * iPhone の Safari は、muted と playsInline がそろっていないと自動で再生しない。
 * 次のときは自動で再生せず、自分で再生できるように操作ボタンを出す。
 * - 低電力モードなどで、ブラウザが自動再生を断ったとき
 * - OS の設定で、動きを減らすようにしているとき
 */
const Component: FC<HintVideoProps> = ({ className, src, label }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasControls, setHasControls] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // React は muted を属性として書き出さないので、再生の前に要素へ直接入れる
    video.defaultMuted = true;
    video.muted = true;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      setHasControls(true);
      return;
    }

    let isActive = true;
    video.play().then(
      () => isActive && setHasControls(false),
      (error: unknown) => {
        const isBlocked = error instanceof DOMException && error.name === 'NotAllowedError';
        if (isActive && isBlocked) setHasControls(true);
      },
    );
    return () => {
      isActive = false;
    };
  }, [src]);

  return <video ref={videoRef} className={className} src={src} aria-label={label} controls={hasControls} loop muted playsInline />;
};

export const HintVideo = styled(Component)`
  display: block;
  width: 100%;
  height: auto;
`;
