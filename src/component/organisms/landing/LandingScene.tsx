import styled from '@emotion/styled';
import { useEffect, useRef, useState } from 'react';

import type { HeatField } from '@src/utils/landing/heatField';
import type { SceneStatus } from '@src/utils/landing/sceneStatus';
import type { FC, RefObject } from 'react';

import { useSharedTheme } from '@src/hooks/useSharedTheme';
import { buildHeatPalette, buildSceneLayout, drawBackdrop, drawBoxes, drawHeatCells, drawTag, sceneColorsFromTheme } from '@src/utils/landing/drawScene';
import { createHeatField, playerPosition, prewarmHeatField, stepHeatField } from '@src/utils/landing/heatField';
import { LANDING_MOBILE_MEDIA } from '@src/utils/landing/pageConfig';
import { resolveHorizonY } from '@src/utils/landing/projection';
import { READOUT_LABELS, REDUCED_MOTION_QUERY, SAMPLE_PLAYERS, SCENE_ANIMATION, SCENE_TAG, TRACKED_PLAYER_INDEX } from '@src/utils/landing/sceneConfig';
import { readSceneStatus } from '@src/utils/landing/sceneStatus';

export type LandingSceneProps = {
  className?: string;
  /** 文字ブロック。地平線をこの下端より下に置く */
  contentRef: RefObject<HTMLElement | null>;
};

const MS_PER_SECOND = 1000;
const FRAME_INTERVAL_MS = MS_PER_SECOND / SCENE_ANIMATION.maxFps;

/**
 * ランディングページの背景。歩く目線の床に、サンプルのプレイヤーが通った跡がヒートマップとして残り、冷めていく。
 * 飾りなので支援技術からは隠す。タブが裏にあるとき、画面外にあるとき、OS で動きを減らす設定のときは止める。
 */
const Component: FC<LandingSceneProps> = ({ className, contentRef }) => {
  const { theme } = useSharedTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HeatField | null>(null);
  const [status, setStatus] = useState<SceneStatus | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    if (!fieldRef.current) {
      fieldRef.current = createHeatField();
      prewarmHeatField(fieldRef.current);
    }
    const field = fieldRef.current;
    const colors = sceneColorsFromTheme(theme);
    const palette = buildHeatPalette();
    const fontFamily = theme.typography.fontFamily.monospace;
    // 動かない層は大きさが変わったときだけ描き、毎フレームは貼るだけにする
    const backdropLayer = document.createElement('canvas');
    const boxLayer = document.createElement('canvas');
    let layout: ReturnType<typeof buildSceneLayout> | null = null;
    let pixelRatio = 1;

    const rebuild = () => {
      const bounds = canvas.getBoundingClientRect();
      const width = Math.round(bounds.width);
      const height = Math.round(bounds.height);
      if (width <= 0 || height <= 0) {
        layout = null;
        return;
      }
      pixelRatio = Math.min(window.devicePixelRatio || 1, SCENE_ANIMATION.maxPixelRatio);
      const contentBottom = contentRef.current ? contentRef.current.getBoundingClientRect().bottom - bounds.top : 0;
      layout = buildSceneLayout(width, height, resolveHorizonY(height, contentBottom), field);
      for (const layer of [canvas, backdropLayer, boxLayer]) {
        layer.width = Math.round(width * pixelRatio);
        layer.height = Math.round(height * pixelRatio);
      }
      const backdropContext = backdropLayer.getContext('2d');
      if (backdropContext) {
        backdropContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        drawBackdrop(backdropContext, layout, colors);
      }
      const boxContext = boxLayer.getContext('2d');
      if (boxContext) {
        boxContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        drawBoxes(boxContext, layout, colors);
      }
    };

    const render = () => {
      if (!layout) return;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(backdropLayer, 0, 0);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      drawHeatCells(context, layout, field, palette);
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.drawImage(boxLayer, 0, 0);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      drawTag(context, layout, colors, playerPosition(SAMPLE_PLAYERS[TRACKED_PLAYER_INDEX], field.elapsed), SCENE_TAG.label, fontFamily);
    };

    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
    let frameId = 0;
    let lastFrameAt = 0;
    let lastStatusAt = 0;
    let inView = true;

    const onFrame = (now: number) => {
      frameId = requestAnimationFrame(onFrame);
      const elapsedMs = now - lastFrameAt;
      if (elapsedMs < FRAME_INTERVAL_MS) return;
      lastFrameAt = now;
      stepHeatField(field, Math.min(elapsedMs / MS_PER_SECOND, SCENE_ANIMATION.maxStepSeconds));
      render();
      if (now - lastStatusAt >= SCENE_ANIMATION.statusIntervalMs) {
        lastStatusAt = now;
        setStatus(readSceneStatus(field));
      }
    };

    const syncAnimation = () => {
      const shouldRun = !reducedMotion.matches && !document.hidden && inView;
      if (shouldRun && frameId === 0) {
        lastFrameAt = performance.now();
        frameId = requestAnimationFrame(onFrame);
      } else if (!shouldRun && frameId !== 0) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const onResize = () => {
      rebuild();
      render();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(canvas);
    if (contentRef.current) resizeObserver.observe(contentRef.current);

    const intersectionObserver = new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      syncAnimation();
    });
    intersectionObserver.observe(canvas);

    document.addEventListener('visibilitychange', syncAnimation);
    reducedMotion.addEventListener('change', syncAnimation);

    onResize();
    setStatus(readSceneStatus(field));
    syncAnimation();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', syncAnimation);
      reducedMotion.removeEventListener('change', syncAnimation);
    };
  }, [theme, contentRef]);

  const readout = [
    { label: READOUT_LABELS.session, value: READOUT_LABELS.sessionValue },
    { label: READOUT_LABELS.position, value: status?.position ?? READOUT_LABELS.pending },
    { label: READOUT_LABELS.events, value: status ? String(status.events) : READOUT_LABELS.pending },
    { label: READOUT_LABELS.players, value: String(SAMPLE_PLAYERS.length) },
  ];

  return (
    <div className={className} aria-hidden='true'>
      <canvas ref={canvasRef} className={`${className}__canvas`} />
      <p className={`${className}__readout`}>
        {readout.map((item) => (
          <span key={item.label} className={`${className}__item`}>
            <span>{item.label}</span>
            <span className={`${className}__value`}>{item.value}</span>
          </span>
        ))}
      </p>
    </div>
  );
};

export const LandingScene = styled(Component)`
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;

  &__canvas {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }

  &__readout {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.lg};
    padding: ${({ theme }) => theme.spacing['2xl']} ${({ theme }) => theme.spacing['2xl']} ${({ theme }) => theme.spacing.lg};
    margin: 0;
    font-family: ${({ theme }) => theme.typography.fontFamily.monospace};
    font-size: ${({ theme }) => theme.typography.fontSize.xs};
    font-variant-numeric: tabular-nums;
    color: ${({ theme }) => theme.colors.text.tertiary};
    background: linear-gradient(to top, ${({ theme }) => theme.colors.background.default}, transparent);
  }

  &__item {
    display: inline-flex;
    gap: ${({ theme }) => theme.spacing.sm};
  }

  &__value {
    color: ${({ theme }) => theme.colors.text.link};
  }

  ${LANDING_MOBILE_MEDIA} {
    &__readout {
      padding-right: ${({ theme }) => theme.spacing.lg};
      padding-left: ${({ theme }) => theme.spacing.lg};
    }
  }
`;
