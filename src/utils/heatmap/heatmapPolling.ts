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

/** 続けて失敗しているときの間隔の上限。API が不調なときに、待っている全員で押しかけないようにする */
const MAX_DELAY_AFTER_FAILURE_MS = 30_000;

const UNFINISHED_STATUSES: readonly HeatmapTask['status'][] = ['pending', 'processing'];

const growingDelay = (firstDelay: number, count: number, maxDelay: number) => Math.min(firstDelay * DELAY_GROWTH ** Math.max(count - 1, 0), maxDelay);

/**
 * 集計が終わったかを次に確かめるまでの時間（ミリ秒）。もう確かめなくてよければ false。
 * @param status 最後に分かっているタスクの状態
 * @param checkCount これまでに確かめた回数（失敗した回も数える）
 * @param failuresInARow 最後に取得できてから、続けて失敗した回数
 */
export function nextHeatmapPollDelay(status: HeatmapTask['status'] | undefined, checkCount: number, failuresInARow: number): number | false {
  if (!status || !UNFINISHED_STATUSES.includes(status)) return false;
  if (failuresInARow > 0) return growingDelay(MAX_DELAY_MS, failuresInARow, MAX_DELAY_AFTER_FAILURE_MS);
  return growingDelay(FIRST_DELAY_MS, checkCount, MAX_DELAY_MS);
}
