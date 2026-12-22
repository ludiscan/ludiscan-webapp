import type { HeatmapTask } from '@src/modeles/heatmaptask';
import type { QueryState } from '@tanstack/react-query';

/** 最初に確かめるまでの時間。短い集計はここで終わっている */
const FIRST_DELAY_MS = 500;

/** 確かめるたびに間隔をこの倍率で延ばす */
const DELAY_GROWTH = 2;

/**
 * 間隔の上限。集計が終わってから表示されるまでの遅れも、最大でこの長さになる。
 * 教室の30人が一緒に待っても、API への問い合わせが増えすぎない値にしている
 */
const MAX_DELAY_MS = 2000;

/** 取得に失敗し続けているときの間隔の上限。API が不調なときに、待っている全員で押しかけないようにする */
const MAX_DELAY_AFTER_FAILURE_MS = 30_000;

const UNFINISHED_STATUSES: readonly HeatmapTask['status'][] = ['pending', 'processing'];

type HeatmapTaskQueryState = Pick<
  QueryState<HeatmapTask | null>,
  'data' | 'status' | 'dataUpdateCount' | 'errorUpdateCount' | 'dataUpdatedAt' | 'errorUpdatedAt'
>;

/**
 * 集計が終わったかを次に確かめるまでの時間（ミリ秒）。もう確かめなくてよければ false。
 * 失敗した直後は、最後に取得できてからの長さと同じだけ待つ。失敗が続くほど延び、取得できたら元の間隔に戻る。
 * @param state タスクを取得するクエリの状態
 * @param createdStatus 作成したときのタスクの状態。まだ一度も取得できていない間に使う
 */
export function nextHeatmapPollDelay(state: HeatmapTaskQueryState, createdStatus: HeatmapTask['status'] | undefined): number | false {
  const taskStatus = state.data?.status ?? createdStatus;
  if (!taskStatus || !UNFINISHED_STATUSES.includes(taskStatus)) return false;
  if (state.status === 'error') {
    const sinceLastSuccess = state.errorUpdatedAt - state.dataUpdatedAt;
    // タブが裏にある間は確かめないので、その時間だけで長く待たないよう、失敗した回数でも抑える
    const allowedByCount = MAX_DELAY_MS * DELAY_GROWTH ** (state.errorUpdateCount - 1);
    return Math.min(Math.max(sinceLastSuccess, MAX_DELAY_MS), allowedByCount, MAX_DELAY_AFTER_FAILURE_MS);
  }
  const waited = Math.max(state.dataUpdateCount + state.errorUpdateCount - 1, 0);
  return Math.min(FIRST_DELAY_MS * DELAY_GROWTH ** waited, MAX_DELAY_MS);
}
