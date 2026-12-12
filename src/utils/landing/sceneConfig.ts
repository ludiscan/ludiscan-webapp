/**
 * ランディングページ背景シーンの設定値。
 * ワールド座標は x: 右, y: 上, z: 奥。長さの単位はヒートマップのセル 2 個ぶんを 1 とする。
 */

import { dimensions } from '@src/styles/style';

export type PathPoint = { x: number; z: number };

export type SceneBox = { x: number; z: number; width: number; depth: number; height: number };

export type SamplePlayer = {
  /** 往復する経路 */
  path: readonly PathPoint[];
  /** 経路上を進む速さ (単位/秒) */
  speed: number;
  /** 開始位置 (経路の往復 1 周に対する比率) */
  phase: number;
  /** 経路から横へずらす量 */
  lateralOffset: number;
  /** 横揺れの幅 */
  wobbleAmplitude: number;
  /** 横揺れの速さ (rad/秒) */
  wobbleSpeed: number;
};

/** カメラ (歩く目線) */
export const SCENE_CAMERA = {
  /** 目線の高さ */
  height: 2.5,
  /** 焦点距離 = 描画幅 × この比率 */
  focalRatio: 0.6,
  /** 焦点距離の計算に使う描画幅の下限 (px)。狭い画面でも床が小さくなりすぎないようにする */
  minFocalWidth: 720,
  /** 消失点の x 位置 (描画幅に対する比率) */
  vanishXRatio: 0.617,
  /** これより手前にある点は描かない */
  nearClip: 0.8,
} as const;

/** 地平線の位置 */
export const SCENE_HORIZON = {
  /** 描画領域の高さに対する比率 */
  ratio: 0.52,
  /** 文字ブロックの下端から地平線までに空ける最小の余白 (px) */
  gapBelowContent: 8,
} as const;

/** 空 (地平線より上) のグラデーション。上端は背景色のまま、地平線に向けて少し明るくする */
export const SCENE_SKY = {
  midStop: 0.6,
  midAlpha: 0.12,
  horizonAlpha: 0.5,
} as const;

/** 床のグリッド線 */
export const SCENE_GRID = {
  step: 2,
  halfWidth: 60,
  depth: 90,
  /** 奥行き方向の線を分割して描くときの最初の z と、区間ごとの伸び率 */
  firstSegmentZ: 1.3,
  segmentGrowth: 1.18,
  nearAlpha: 0.22,
  farAlpha: 0.04,
  /** この奥行きで farAlpha まで薄くなる */
  fadeDepth: 46,
  fadePower: 1.4,
  lineWidth: 1,
} as const;

/** 床に置く箱 */
export const SCENE_BOXES: readonly SceneBox[] = [
  { x: 6, z: 16, width: 4, depth: 5, height: 4.6 },
  { x: 1.5, z: 36, width: 7, depth: 6, height: 6.4 },
  { x: -11, z: 22, width: 6, depth: 5, height: 2 },
  { x: -8, z: 10, width: 3, depth: 3, height: 1.1 },
  { x: -12, z: 44, width: 8, depth: 6, height: 2.2 },
  { x: -24, z: 34, width: 8, depth: 8, height: 2.3 },
  { x: 14, z: 40, width: 8, depth: 8, height: 2.3 },
];

/**
 * 狭い画面では文字がシーンのすぐ上まで来るので、箱が地平線より上へ伸びて文字に重ならないよう、
 * 箱の高さを目線の高さに対するこの比率までに抑える
 */
export const SCENE_NARROW = { maxWidth: dimensions.mobileWidth, boxHeightRatio: 0.85 } as const;

export const SCENE_BOX_STYLE = {
  fillAlpha: 0.93,
  frontEdgeAlpha: 0.9,
  backEdgeAlpha: 0.35,
  lineWidth: 1.2,
} as const;

/** サンプルのプレイヤーが往復する経路。手前は同じ道を通り、途中で二手に分かれる */
const SHARED_PATH_START: readonly PathPoint[] = [
  { x: -1.7, z: 3.4 },
  { x: -1.6, z: 6 },
  { x: 0, z: 9 },
  { x: 1, z: 13 },
];

export const SAMPLE_PATHS = {
  main: [...SHARED_PATH_START, { x: -2, z: 18 }, { x: -6, z: 24 }, { x: -3, z: 30 }],
  side: [...SHARED_PATH_START, { x: 3.4, z: 18.5 }, { x: 4.2, z: 25 }, { x: 1.2, z: 31 }],
} as const satisfies Record<string, readonly PathPoint[]>;

/** サンプルのプレイヤー。人数は読み出しの players にそのまま出る */
export const SAMPLE_PLAYERS: readonly SamplePlayer[] = [
  { path: SAMPLE_PATHS.main, speed: 1.5, phase: 0.08, lateralOffset: 0, wobbleAmplitude: 0.5, wobbleSpeed: 0.7 },
  { path: SAMPLE_PATHS.side, speed: 1.15, phase: 0.36, lateralOffset: 0.5, wobbleAmplitude: 0.4, wobbleSpeed: 0.5 },
  { path: SAMPLE_PATHS.main, speed: 1.8, phase: 0.62, lateralOffset: -0.6, wobbleAmplitude: 0.6, wobbleSpeed: 0.9 },
  { path: SAMPLE_PATHS.side, speed: 1.3, phase: 0.87, lateralOffset: -0.2, wobbleAmplitude: 0.7, wobbleSpeed: 0.4 },
];

/** 読み出しとタグで追いかけるプレイヤー (SAMPLE_PLAYERS の番号) */
export const TRACKED_PLAYER_INDEX = 0;

/** プレイヤー 1 人が 1 秒に記録する位置ログの数 (読み出しの events の数え方) */
export const SAMPLE_EVENTS_PER_SECOND = 10;

/** ヒートマップ (プレイヤーが通った跡が残り、時間とともに冷めていく) */
export const HEAT_FIELD = {
  minX: -14,
  maxX: 14,
  minZ: 3.5,
  maxZ: 34,
  cellSize: 0.5,
  /** セル同士のすき間 (セルの各辺を内側へ寄せる量) */
  cellInset: 0.07,
  /** プレイヤーの周りで熱が乗る半径と広がり */
  depositRadius: 1.6,
  depositSigma: 0.7,
  /** 1 秒あたりに乗る熱 */
  depositRate: 1,
  /** 熱が 1/e になるまでの秒数 */
  decaySeconds: 8,
  /** この値で最も熱い色になる */
  fullHeat: 1.5,
  /** 表示するかどうかのしきい値 (fullHeat に対する比率) */
  visibleThreshold: 0.08,
  /** セルごとのばらつき (データらしい粗さを出す) */
  noiseMin: 0.55,
  noiseMax: 1.3,
  /** セルごとの明滅。跡が冷めていく間も、タイルが息をしているように見せる */
  shimmerAmplitude: 0.22,
  shimmerSpeed: 1.7,
} as const;

/** セルごとのばらつきを決めるハッシュの係数 */
export const HEAT_NOISE_HASH = { colFactor: 12.9898, rowFactor: 78.233, scale: 43758.5453 } as const;

/** セルの色。低・中・高の 3 色をなめらかにつなぐ */
export const HEAT_COLORS = {
  low: '#3B8FD9',
  mid: '#C084B5',
  high: '#E8743B',
  /** 色の段階数 */
  levels: 32,
  alpha: 0.93,
  /** しきい値を越えた直後は薄く出す。この強さで alpha まで濃くなる */
  fadeInRange: 0.14,
} as const;

/** アニメーション */
export const SCENE_ANIMATION = {
  /** 1 秒あたりの描画回数の上限 */
  maxFps: 30,
  /** 1 回の更新で進める時間の上限 (秒)。タブが戻った直後に飛ばないようにする */
  maxStepSeconds: 0.1,
  /** 最初の 1 枚を描く前に進めておく時間と、その刻み (秒) */
  prewarmSeconds: 60,
  prewarmStepSeconds: 0.1,
  /** 読み出しを書き換える間隔 (ミリ秒) */
  statusIntervalMs: 500,
  /** 端末の画素密度の上限 */
  maxPixelRatio: 2,
} as const;

/** プレイヤーに付けるタグ */
export const SCENE_TAG = {
  label: 'player 1',
  dotRadius: 3,
  /** 引き出し線の長さ (上へ, 横へ) */
  leaderUp: 30,
  leaderSide: 10,
  fontSize: 11,
  paddingX: 7,
  height: 19,
  radius: 4,
  backgroundAlpha: 0.88,
  lineWidth: 1,
} as const;

/** 読み出しの座標の小数桁数 */
export const READOUT_POSITION_DIGITS = 1;

/** 読み出しの見出し。デバッグ表示なので言語によらず同じ */
export const READOUT_LABELS = {
  session: 'session',
  sessionValue: 'SAMPLE',
  position: 'pos',
  events: 'events',
  players: 'players',
  /** 値がまだ無いときに出す文字 */
  pending: '-',
} as const;

/** OS の「視差効果を減らす」設定を調べるメディアクエリ */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
