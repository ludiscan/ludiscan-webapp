import type { PathPoint, SamplePlayer, SceneBox } from '@src/utils/landing/sceneConfig';

import { HEAT_FIELD, HEAT_NOISE_HASH, SAMPLE_EVENTS_PER_SECOND, SAMPLE_PLAYERS, SCENE_ANIMATION, SCENE_BOXES } from '@src/utils/landing/sceneConfig';

/** プレイヤーが通った跡を熱としてためるグリッド */
export type HeatField = {
  cols: number;
  rows: number;
  /** セルごとの熱 */
  values: Float32Array;
  /** セルごとのばらつき (固定) */
  noise: Float32Array;
  /** セルごとの明滅の位相 (固定) */
  shimmerPhase: Float32Array;
  /** 箱の下など、熱を乗せないセル */
  blocked: Uint8Array;
  /** 経過時間 (秒) */
  elapsed: number;
};

const FULL_TURN = Math.PI * 2;

function segmentLengths(path: readonly PathPoint[]): number[] {
  return path.slice(1).map((point, i) => Math.hypot(point.x - path[i].x, point.z - path[i].z));
}

export function pathLength(path: readonly PathPoint[]): number {
  return segmentLengths(path).reduce((sum, length) => sum + length, 0);
}

/** 経路の始点から distance だけ進んだ点と、そこでの進行方向 (単位ベクトル) */
export function pointOnPath(distance: number, path: readonly PathPoint[]): { point: PathPoint; direction: PathPoint } {
  const lengths = segmentLengths(path);
  let rest = Math.max(0, distance);
  for (let i = 0; i < lengths.length; i++) {
    const isLast = i === lengths.length - 1;
    if (rest <= lengths[i] || isLast) {
      const t = lengths[i] === 0 ? 0 : Math.min(1, rest / lengths[i]);
      const from = path[i];
      const to = path[i + 1];
      return {
        point: { x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t },
        direction: lengths[i] === 0 ? { x: 0, z: 1 } : { x: (to.x - from.x) / lengths[i], z: (to.z - from.z) / lengths[i] },
      };
    }
    rest -= lengths[i];
  }
  return { point: path[0], direction: { x: 0, z: 1 } };
}

/** ある時刻のプレイヤーの位置。経路を往復しながら、左右に少し揺れる */
export function playerPosition(player: SamplePlayer, time: number): PathPoint {
  const { path } = player;
  const length = pathLength(path);
  const roundTrip = length * 2;
  const travelled = (player.phase * roundTrip + player.speed * time) % roundTrip;
  const distance = travelled <= length ? travelled : roundTrip - travelled;
  const { point, direction } = pointOnPath(distance, path);
  const lateral = player.lateralOffset + player.wobbleAmplitude * Math.sin(player.wobbleSpeed * time + player.phase * FULL_TURN);
  // 進行方向に直交する向きへずらす
  return { x: point.x + direction.z * lateral, z: point.z - direction.x * lateral };
}

/** セルの番号から決まる 0〜1 の値 (毎回同じ結果になる) */
function cellHash(col: number, row: number): number {
  const value = Math.sin(col * HEAT_NOISE_HASH.colFactor + row * HEAT_NOISE_HASH.rowFactor) * HEAT_NOISE_HASH.scale;
  return value - Math.floor(value);
}

function isInsideBox(x: number, z: number, boxes: readonly SceneBox[]): boolean {
  return boxes.some((box) => x >= box.x && x <= box.x + box.width && z >= box.z && z <= box.z + box.depth);
}

/** セルの手前左の角 */
export function cellOrigin(col: number, row: number): PathPoint {
  return { x: HEAT_FIELD.minX + col * HEAT_FIELD.cellSize, z: HEAT_FIELD.minZ + row * HEAT_FIELD.cellSize };
}

export function cellCenter(col: number, row: number): PathPoint {
  const origin = cellOrigin(col, row);
  return { x: origin.x + HEAT_FIELD.cellSize / 2, z: origin.z + HEAT_FIELD.cellSize / 2 };
}

export function createHeatField(boxes: readonly SceneBox[] = SCENE_BOXES): HeatField {
  const cols = Math.round((HEAT_FIELD.maxX - HEAT_FIELD.minX) / HEAT_FIELD.cellSize);
  const rows = Math.round((HEAT_FIELD.maxZ - HEAT_FIELD.minZ) / HEAT_FIELD.cellSize);
  const noise = new Float32Array(cols * rows);
  const shimmerPhase = new Float32Array(cols * rows);
  const blocked = new Uint8Array(cols * rows);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const index = row * cols + col;
      noise[index] = HEAT_FIELD.noiseMin + (HEAT_FIELD.noiseMax - HEAT_FIELD.noiseMin) * cellHash(col, row);
      // ばらつきとは別の並びにするため、行と列を入れ替えて引く
      shimmerPhase[index] = cellHash(row, col) * FULL_TURN;
      const center = cellCenter(col, row);
      blocked[index] = isInsideBox(center.x, center.z, boxes) ? 1 : 0;
    }
  }
  return { cols, rows, values: new Float32Array(cols * rows), noise, shimmerPhase, blocked, elapsed: 0 };
}

function deposit(field: HeatField, position: PathPoint, amount: number): void {
  const { cols, rows, values, blocked } = field;
  const reach = Math.ceil(HEAT_FIELD.depositRadius / HEAT_FIELD.cellSize);
  const centerCol = Math.floor((position.x - HEAT_FIELD.minX) / HEAT_FIELD.cellSize);
  const centerRow = Math.floor((position.z - HEAT_FIELD.minZ) / HEAT_FIELD.cellSize);
  const falloff = 2 * HEAT_FIELD.depositSigma * HEAT_FIELD.depositSigma;
  for (let row = Math.max(0, centerRow - reach); row <= Math.min(rows - 1, centerRow + reach); row++) {
    for (let col = Math.max(0, centerCol - reach); col <= Math.min(cols - 1, centerCol + reach); col++) {
      const index = row * cols + col;
      if (blocked[index]) continue;
      const center = cellCenter(col, row);
      const distanceSq = (center.x - position.x) ** 2 + (center.z - position.z) ** 2;
      if (distanceSq > HEAT_FIELD.depositRadius * HEAT_FIELD.depositRadius) continue;
      values[index] += amount * Math.exp(-distanceSq / falloff);
    }
  }
}

/** seconds だけ時間を進める。全体を冷まし、プレイヤーのいる場所に熱を乗せる */
export function stepHeatField(field: HeatField, seconds: number, players: readonly SamplePlayer[] = SAMPLE_PLAYERS): void {
  if (seconds <= 0) return;
  const decay = Math.exp(-seconds / HEAT_FIELD.decaySeconds);
  const { values } = field;
  for (let i = 0; i < values.length; i++) values[i] *= decay;
  field.elapsed += seconds;
  for (const player of players) {
    deposit(field, playerPosition(player, field.elapsed), HEAT_FIELD.depositRate * seconds);
  }
}

/** 最初の 1 枚から跡が見えるように、あらかじめ時間を進めておく */
export function prewarmHeatField(field: HeatField, players: readonly SamplePlayer[] = SAMPLE_PLAYERS): void {
  const steps = Math.round(SCENE_ANIMATION.prewarmSeconds / SCENE_ANIMATION.prewarmStepSeconds);
  for (let i = 0; i < steps; i++) stepHeatField(field, SCENE_ANIMATION.prewarmStepSeconds, players);
}

/** セルの表示の強さ (0〜1)。0 は表示しない */
export function cellIntensity(field: HeatField, index: number): number {
  const shimmer = 1 + HEAT_FIELD.shimmerAmplitude * Math.sin(field.elapsed * HEAT_FIELD.shimmerSpeed + field.shimmerPhase[index]);
  const level = (field.values[index] * field.noise[index] * shimmer) / HEAT_FIELD.fullHeat;
  if (level <= HEAT_FIELD.visibleThreshold) return 0;
  return Math.min(1, (level - HEAT_FIELD.visibleThreshold) / (1 - HEAT_FIELD.visibleThreshold));
}

/** これまでに記録された位置ログの数 */
export function recordedEvents(field: HeatField, players: readonly SamplePlayer[] = SAMPLE_PLAYERS): number {
  return Math.floor(field.elapsed * SAMPLE_EVENTS_PER_SECOND) * players.length;
}
