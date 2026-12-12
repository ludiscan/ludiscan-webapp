import type { Theme } from '@emotion/react';
import type { HeatField } from '@src/utils/landing/heatField';
import type { SceneView } from '@src/utils/landing/projection';
import type { PathPoint, SceneBox } from '@src/utils/landing/sceneConfig';

import { cellIntensity, cellOrigin } from '@src/utils/landing/heatField';
import { createSceneView, projectPoint } from '@src/utils/landing/projection';
import {
  HEAT_COLORS,
  HEAT_FIELD,
  SCENE_BOX_STYLE,
  SCENE_BOXES,
  SCENE_CAMERA,
  SCENE_GRID,
  SCENE_NARROW,
  SCENE_SKY,
  SCENE_TAG,
} from '@src/utils/landing/sceneConfig';

/** 描画に使う Canvas 2D の機能 (テストでは記録用の代役を渡す) */
export type SceneContext = Pick<
  CanvasRenderingContext2D,
  | 'fillStyle'
  | 'strokeStyle'
  | 'globalAlpha'
  | 'lineWidth'
  | 'font'
  | 'textBaseline'
  | 'beginPath'
  | 'closePath'
  | 'moveTo'
  | 'lineTo'
  | 'arcTo'
  | 'arc'
  | 'fill'
  | 'stroke'
  | 'fillRect'
  | 'fillText'
  | 'measureText'
  | 'createLinearGradient'
>;

export type SceneColors = {
  background: string;
  horizon: string;
  grid: string;
  boxFill: string;
  boxTop: string;
  boxEdge: string;
  tagBackground: string;
  tagBorder: string;
  tagText: string;
  tagLeader: string;
  tagDot: string;
};

/** 描画領域の大きさごとに 1 度だけ計算しておく配置 */
export type SceneLayout = {
  width: number;
  height: number;
  view: SceneView;
  /** 箱の高さの上限 (狭い画面だけ、文字に重ならないよう抑える) */
  boxHeightLimit: number;
  /** セルの 4 隅の画面座標 (1 セルあたり x, y を 4 組) */
  cellQuads: Float32Array;
  /** 画面内に入るセルだけ 1 */
  cellVisible: Uint8Array;
};

const HEX_COLOR = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const HEX_RADIX = 16;
const QUAD_SIZE = 8;
const QUARTER_TURNS = 4;

export function parseHexColor(color: string): [number, number, number] | null {
  const match = HEX_COLOR.exec(color.trim());
  if (!match) return null;
  return [parseInt(match[1], HEX_RADIX), parseInt(match[2], HEX_RADIX), parseInt(match[3], HEX_RADIX)];
}

/** #RRGGBB に透明度を付ける。それ以外の書式の色はそのまま返す */
export function withAlpha(color: string, alpha: number): string {
  const rgb = parseHexColor(color);
  return rgb ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})` : color;
}

export function sceneColorsFromTheme(theme: Theme): SceneColors {
  const { background, border, text } = theme.colors;
  return {
    background: background.default,
    horizon: background.paper,
    grid: text.tertiary,
    boxFill: background.paper,
    boxTop: background.elevated,
    boxEdge: border.interactive,
    tagBackground: background.default,
    tagBorder: border.strong,
    tagText: text.secondary,
    tagLeader: text.tertiary,
    tagDot: HEAT_COLORS.high,
  };
}

/** 強さの段階ごとの塗り色。0 番は「表示しない」 */
export function buildHeatPalette(): string[] {
  const stops = [HEAT_COLORS.low, HEAT_COLORS.mid, HEAT_COLORS.high].map((color) => parseHexColor(color) ?? [0, 0, 0]);
  const palette = [''];
  for (let level = 1; level <= HEAT_COLORS.levels; level++) {
    const t = level / HEAT_COLORS.levels;
    const scaled = t * (stops.length - 1);
    const from = stops[Math.min(stops.length - 2, Math.floor(scaled))];
    const to = stops[Math.min(stops.length - 1, Math.floor(scaled) + 1)];
    const mix = scaled - Math.min(stops.length - 2, Math.floor(scaled));
    const [r, g, b] = from.map((channel, i) => Math.round(channel + (to[i] - channel) * mix));
    const alpha = HEAT_COLORS.alpha * Math.min(1, t / HEAT_COLORS.fadeInRange);
    palette.push(`rgba(${r}, ${g}, ${b}, ${alpha})`);
  }
  return palette;
}

export function buildSceneLayout(width: number, height: number, horizonY: number, field: Pick<HeatField, 'cols' | 'rows'>): SceneLayout {
  const view = createSceneView(width, horizonY);
  const count = field.cols * field.rows;
  const cellQuads = new Float32Array(count * QUAD_SIZE);
  const cellVisible = new Uint8Array(count);
  const inset = HEAT_FIELD.cellInset;
  const far = HEAT_FIELD.cellSize - inset;
  for (let row = 0; row < field.rows; row++) {
    for (let col = 0; col < field.cols; col++) {
      const index = row * field.cols + col;
      const origin = cellOrigin(col, row);
      const corners = [
        projectPoint(view, origin.x + inset, 0, origin.z + inset),
        projectPoint(view, origin.x + far, 0, origin.z + inset),
        projectPoint(view, origin.x + far, 0, origin.z + far),
        projectPoint(view, origin.x + inset, 0, origin.z + far),
      ];
      if (corners.some((corner) => corner === null)) continue;
      const xs = corners.map((corner) => corner?.x ?? 0);
      const ys = corners.map((corner) => corner?.y ?? 0);
      if (Math.max(...xs) < 0 || Math.min(...xs) > width || Math.min(...ys) > height) continue;
      cellVisible[index] = 1;
      corners.forEach((corner, i) => {
        cellQuads[index * QUAD_SIZE + i * 2] = corner?.x ?? 0;
        cellQuads[index * QUAD_SIZE + i * 2 + 1] = corner?.y ?? 0;
      });
    }
  }
  const boxHeightLimit = width <= SCENE_NARROW.maxWidth ? SCENE_CAMERA.height * SCENE_NARROW.boxHeightRatio : Infinity;
  return { width, height, view, boxHeightLimit, cellQuads, cellVisible };
}

function gridAlpha(z: number): number {
  const fade = Math.max(0, 1 - z / SCENE_GRID.fadeDepth) ** SCENE_GRID.fadePower;
  return SCENE_GRID.farAlpha + (SCENE_GRID.nearAlpha - SCENE_GRID.farAlpha) * fade;
}

function strokeFloorLine(ctx: SceneContext, view: SceneView, from: PathPoint, to: PathPoint, alpha: number): void {
  const a = projectPoint(view, from.x, 0, from.z);
  const b = projectPoint(view, to.x, 0, to.z);
  if (!a || !b) return;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

/** 動かない奥の層: 背景、空のグラデーション、床のグリッド */
export function drawBackdrop(ctx: SceneContext, layout: SceneLayout, colors: SceneColors): void {
  const { width, height, view } = layout;
  ctx.globalAlpha = 1;
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, width, height);

  const sky = ctx.createLinearGradient(0, 0, 0, view.horizonY);
  sky.addColorStop(0, withAlpha(colors.horizon, 0));
  sky.addColorStop(SCENE_SKY.midStop, withAlpha(colors.horizon, SCENE_SKY.midAlpha));
  sky.addColorStop(1, withAlpha(colors.horizon, SCENE_SKY.horizonAlpha));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, view.horizonY);

  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = SCENE_GRID.lineWidth;
  // 奥行き方向の線。遠くほど薄くするため、区間に分けて描く
  for (let x = -SCENE_GRID.halfWidth; x <= SCENE_GRID.halfWidth; x += SCENE_GRID.step) {
    for (let z = SCENE_GRID.firstSegmentZ; z < SCENE_GRID.depth; z *= SCENE_GRID.segmentGrowth) {
      const next = z * SCENE_GRID.segmentGrowth;
      strokeFloorLine(ctx, view, { x, z }, { x, z: next }, gridAlpha((z + next) / 2));
    }
  }
  // 横方向の線
  for (let z = SCENE_GRID.step; z < SCENE_GRID.depth; z += SCENE_GRID.step) {
    strokeFloorLine(ctx, view, { x: -SCENE_GRID.halfWidth, z }, { x: SCENE_GRID.halfWidth, z }, gridAlpha(z));
  }
  ctx.globalAlpha = 1;
}

// 箱の頂点: 0-3 が底面 (手前左から反時計回り)、4-7 がその真上
const BOX_FACES: readonly { corners: readonly number[]; top: boolean }[] = [
  { corners: [1, 2, 6, 5], top: false },
  { corners: [3, 0, 4, 7], top: false },
  { corners: [4, 5, 6, 7], top: true },
  { corners: [0, 1, 5, 4], top: false },
];
const BOX_EDGES: readonly { from: number; to: number; back: boolean }[] = [
  { from: 2, to: 3, back: true },
  { from: 6, to: 7, back: true },
  { from: 2, to: 6, back: true },
  { from: 3, to: 7, back: true },
  { from: 1, to: 2, back: false },
  { from: 3, to: 0, back: false },
  { from: 5, to: 6, back: false },
  { from: 7, to: 4, back: false },
  { from: 0, to: 1, back: false },
  { from: 4, to: 5, back: false },
  { from: 0, to: 4, back: false },
  { from: 1, to: 5, back: false },
];

/** 動かない手前の層: 箱。セルの上に重ねる */
export function drawBoxes(ctx: SceneContext, layout: SceneLayout, colors: SceneColors, boxes: readonly SceneBox[] = SCENE_BOXES): void {
  const { view, boxHeightLimit } = layout;
  ctx.lineWidth = SCENE_BOX_STYLE.lineWidth;
  ctx.strokeStyle = colors.boxEdge;
  for (const box of [...boxes].sort((a, b) => b.z - a.z)) {
    const boxHeight = Math.min(box.height, boxHeightLimit);
    const corners = [
      [box.x, 0, box.z],
      [box.x + box.width, 0, box.z],
      [box.x + box.width, 0, box.z + box.depth],
      [box.x, 0, box.z + box.depth],
      [box.x, boxHeight, box.z],
      [box.x + box.width, boxHeight, box.z],
      [box.x + box.width, boxHeight, box.z + box.depth],
      [box.x, boxHeight, box.z + box.depth],
    ].map(([x, y, z]) => projectPoint(view, x, y, z));
    if (corners.some((corner) => corner === null)) continue;
    const points = corners.map((corner) => corner ?? { x: 0, y: 0 });

    ctx.globalAlpha = SCENE_BOX_STYLE.fillAlpha;
    for (const face of BOX_FACES) {
      ctx.fillStyle = face.top ? colors.boxTop : colors.boxFill;
      ctx.beginPath();
      face.corners.forEach((corner, i) => (i === 0 ? ctx.moveTo(points[corner].x, points[corner].y) : ctx.lineTo(points[corner].x, points[corner].y)));
      ctx.closePath();
      ctx.fill();
    }
    for (const edge of BOX_EDGES) {
      ctx.globalAlpha = edge.back ? SCENE_BOX_STYLE.backEdgeAlpha : SCENE_BOX_STYLE.frontEdgeAlpha;
      ctx.beginPath();
      ctx.moveTo(points[edge.from].x, points[edge.from].y);
      ctx.lineTo(points[edge.to].x, points[edge.to].y);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

/** 動く層: ヒートマップのセル。同じ色のセルをまとめて塗る */
export function drawHeatCells(ctx: SceneContext, layout: SceneLayout, field: HeatField, palette: readonly string[]): number {
  const { cellQuads, cellVisible } = layout;
  const levels = palette.length - 1;
  const cellLevels = new Uint8Array(cellVisible.length);
  let drawn = 0;
  for (let index = 0; index < cellVisible.length; index++) {
    if (!cellVisible[index]) continue;
    const intensity = cellIntensity(field, index);
    if (intensity <= 0) continue;
    cellLevels[index] = Math.max(1, Math.round(intensity * levels));
    drawn++;
  }
  ctx.globalAlpha = 1;
  for (let level = 1; level <= levels; level++) {
    let hasCell = false;
    for (let index = 0; index < cellLevels.length; index++) {
      if (cellLevels[index] !== level) continue;
      if (!hasCell) {
        ctx.fillStyle = palette[level];
        ctx.beginPath();
        hasCell = true;
      }
      const offset = index * QUAD_SIZE;
      ctx.moveTo(cellQuads[offset], cellQuads[offset + 1]);
      for (let corner = 1; corner < QUARTER_TURNS; corner++) ctx.lineTo(cellQuads[offset + corner * 2], cellQuads[offset + corner * 2 + 1]);
      ctx.closePath();
    }
    if (hasCell) ctx.fill();
  }
  return drawn;
}

function roundedRectPath(ctx: SceneContext, x: number, y: number, width: number, height: number, radius: number): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/** 床の 1 点に付ける小さな等幅のタグ */
export function drawTag(ctx: SceneContext, layout: SceneLayout, colors: SceneColors, position: PathPoint, label: string, fontFamily: string): void {
  const anchor = projectPoint(layout.view, position.x, 0, position.z);
  if (!anchor) return;
  ctx.font = `${SCENE_TAG.fontSize}px ${fontFamily}`;
  ctx.textBaseline = 'middle';
  const boxWidth = ctx.measureText(label).width + SCENE_TAG.paddingX * 2;
  const elbowY = anchor.y - SCENE_TAG.leaderUp;
  const boxX = anchor.x + SCENE_TAG.leaderSide;
  const boxY = elbowY - SCENE_TAG.height / 2;

  ctx.globalAlpha = 1;
  ctx.lineWidth = SCENE_TAG.lineWidth;
  ctx.strokeStyle = colors.tagLeader;
  ctx.beginPath();
  ctx.moveTo(anchor.x, anchor.y);
  ctx.lineTo(anchor.x, elbowY);
  ctx.lineTo(boxX, elbowY);
  ctx.stroke();

  ctx.fillStyle = colors.tagDot;
  ctx.beginPath();
  ctx.arc(anchor.x, anchor.y, SCENE_TAG.dotRadius, 0, Math.PI * 2);
  ctx.fill();

  roundedRectPath(ctx, boxX, boxY, boxWidth, SCENE_TAG.height, SCENE_TAG.radius);
  ctx.globalAlpha = SCENE_TAG.backgroundAlpha;
  ctx.fillStyle = colors.tagBackground;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = colors.tagBorder;
  ctx.stroke();

  ctx.fillStyle = colors.tagText;
  ctx.fillText(label, boxX + SCENE_TAG.paddingX, elbowY);
}
