import type { HeatmapTask } from '@src/modeles/heatmaptask';

/** 最初に確かめるまでの時間。短い集計はここで終わっている */
const FIRST_DELAY_MS = 500;

/** 確かめるたびに間隔をこの倍率で延ばす */
const DELAY_GROWTH = 2;

/**
 * 間隔の上限。集計が終わってから表示されるまでの遅れも、最大でこの長さになる。
 * 教室の30人が一緒に待っても、API への問い合わせが増えすぎない値にしている
 */
const MAX_DELAY_MS = 2000;

const UNFINISHED_STATUSES: readonly HeatmapTask['status'][] = ['pending', 'processing'];

/**
 * 集計が終わったかを次に確かめるまでの時間（ミリ秒）。もう確かめなくてよければ false。
 * @param status 最後に分かっているタスクの状態
 * @param checkCount これまでに確かめた回数（失敗した回も数える）
 */
export function nextHeatmapPollDelay(status: HeatmapTask['status'] | undefined, checkCount: number): number | false {
  if (!status || !UNFINISHED_STATUSES.includes(status)) return false;
  const waited = Math.max(checkCount - 1, 0);
  return Math.min(FIRST_DELAY_MS * DELAY_GROWTH ** waited, MAX_DELAY_MS);
}
