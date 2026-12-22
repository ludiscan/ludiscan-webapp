import styled from '@emotion/styled';
import { useEffect, useRef, useState } from 'react';

import type { FC } from 'react';

export type HintVideoProps = {
  className?: string;
  src: string;
  label: string;
};

/**
 * 音なしで自動再生を繰り返すヒント動画。
 * iPhone の Safari は、muted と playsInline がそろっていないと自動で再生しない。
 * 低電力モードなどで自動再生を断られたときは、自分で再生できるように操作ボタンを出す。
 */
const Component: FC<HintVideoProps> = ({ className, src, label }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let isActive = true;
    // React は muted を属性として書き出さないので、再生の前に要素へ直接入れる
    video.defaultMuted = true;
    video.muted = true;
    video.play().then(
      () => isActive && setIsAutoplayBlocked(false),
      (error: unknown) => {
        const isBlocked = error instanceof DOMException && error.name === 'NotAllowedError';
        if (isActive && isBlocked) setIsAutoplayBlocked(true);
      },
    );
    return () => {
      isActive = false;
    };
  }, [src]);

  return <video ref={videoRef} className={className} src={src} aria-label={label} controls={isAutoplayBlocked} autoPlay loop muted playsInline />;
};

export const HintVideo = styled(Component)`
  display: block;
  width: 100%;
  height: auto;
`;
