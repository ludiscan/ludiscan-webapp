import { SCENE_CAMERA, SCENE_HORIZON } from '@src/utils/landing/sceneConfig';

export type ScreenPoint = { x: number; y: number };

/** 描画領域に合わせたカメラの状態 */
export type SceneView = {
  focal: number;
  centerX: number;
  horizonY: number;
  cameraHeight: number;
  nearClip: number;
};

/**
 * 地平線の y 位置を決める。
 * ふだんは高さに対する比率で置き、文字ブロックがそれより下まで伸びるときは文字の下へ逃がす。
 */
export function resolveHorizonY(height: number, contentBottom: number): number {
  return Math.max(height * SCENE_HORIZON.ratio, contentBottom + SCENE_HORIZON.gapBelowContent);
}

export function createSceneView(width: number, horizonY: number): SceneView {
  return {
    focal: Math.max(width, SCENE_CAMERA.minFocalWidth) * SCENE_CAMERA.focalRatio,
    centerX: width * SCENE_CAMERA.vanishXRatio,
    horizonY,
    cameraHeight: SCENE_CAMERA.height,
    nearClip: SCENE_CAMERA.nearClip,
  };
}

/** ワールド座標の点を画面へ投影する。カメラより手前すぎる点は null */
export function projectPoint(view: SceneView, x: number, y: number, z: number): ScreenPoint | null {
  if (z < view.nearClip) return null;
  return {
    x: view.centerX + (view.focal * x) / z,
    y: view.horizonY - (view.focal * (y - view.cameraHeight)) / z,
  };
}
