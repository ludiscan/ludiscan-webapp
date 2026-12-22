import { useCallback, useRef } from 'react';

import type { HeatmapTask } from '@src/modeles/heatmaptask';
import type { Query } from '@tanstack/react-query';

import { nextHeatmapPollDelay } from '@src/utils/heatmap/heatmapPolling';

type HeatmapTaskQuery = Query<HeatmapTask | null>;

/**
 * タスクを取得するクエリの refetchInterval を作る。集計が終わるまで、間隔を延ばしながら確かめ続ける。
 * @param createdStatus 作成したときのタスクの状態。まだ一度も取得できていない間に使う
 */
export function useHeatmapPolling(createdStatus: HeatmapTask['status'] | undefined) {
  // クエリが持つのは失敗の合計だけなので、最後に取得できたときの合計をクエリ（タスク）ごとに覚えて、続けて失敗した回数を出す
  const errorsAtLastSuccess = useRef(new WeakMap<HeatmapTaskQuery, number>());

  return useCallback(
    (query: HeatmapTaskQuery) => {
      const { data, status, dataUpdateCount, errorUpdateCount } = query.state;
      if (status !== 'error') errorsAtLastSuccess.current.set(query, errorUpdateCount);
      const failuresInARow = errorUpdateCount - (errorsAtLastSuccess.current.get(query) ?? 0);
      return nextHeatmapPollDelay(data?.status ?? createdStatus, dataUpdateCount + errorUpdateCount, failuresInARow);
    },
    [createdStatus],
  );
}
