import { APP_INFO } from '@src/config/app';
import { dimensions } from '@src/styles/style';

/** ランディングページから出るリンク先 */
export const LANDING_LINKS = {
  start: '/login',
  login: '/login',
  docs: '/heatmap/docs/heatmap/getting-started',
  github: APP_INFO.organization,
} as const;

/** ロゴ (表示サイズは px)。ヘッダーと同じ画像を使う */
export const LANDING_LOGO = {
  src: '/favicon/favicon.svg',
  size: 28,
} as const;

/** 文字まわりの寸法のうち、テーマのトークンに無いもの */
export const LANDING_LAYOUT = {
  /** 製品名の文字サイズ。画面幅に合わせて伸ばし、最大でトークン 5xl のこの倍率まで */
  nameFluidSize: '6.5vw',
  nameMaxScale: 1.6,
  /** ヘッダーから製品名までの間隔 (画面の高さに合わせる) */
  introOffset: '8vh',
  /** 説明文の折り返し幅 */
  descriptionMaxWidth: '22em',
  /** 文字の下に残す、シーンが見える高さ */
  sceneMinHeight: '14rem',
} as const;

/** ログイン済みと分かったときに出す読み込み表示 */
export const LANDING_LOADING = {
  logoSize: 48,
  pulseSeconds: 2,
  pulseMinOpacity: 0.4,
} as const;

/** 画面幅がモバイルのときのメディアクエリ */
export const LANDING_MOBILE_MEDIA = `@media (width <= ${dimensions.mobileWidth}px)`;
