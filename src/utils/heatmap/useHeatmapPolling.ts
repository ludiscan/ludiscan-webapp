import { useCallback, useRef } from 'react';

import type { HeatmapTask } from '@src/modeles/heatmaptask';
import type { Query } from '@tanstack/react-query';

import { nextHeatmapPollDelay } from '@src/utils/heatmap/heatmapPolling';

/**
 * タスクを取得するクエリの refetchInterval を作る。集計が終わるまで、間隔を延ばしながら確かめ続ける。
 * @param createdStatus 作成したときのタスクの状態。まだ一度も取得できていない間に使う
 */
export function useHeatmapPolling(createdStatus: HeatmapTask['status'] | undefined) {
  // クエリが持つのは失敗の合計だけなので、最後に取得できたときの合計を覚えて、続けて失敗した回数を出す
  const errorsAtLastSuccess = useRef(0);

  return useCallback(
    ({ state }: Query<HeatmapTask | null>) => {
      if (state.status !== 'error') errorsAtLastSuccess.current = state.errorUpdateCount;
      const checkCount = state.dataUpdateCount + state.errorUpdateCount;
      const failuresInARow = state.errorUpdateCount - errorsAtLastSuccess.current;
      return nextHeatmapPollDelay(state.data?.status ?? createdStatus, checkCount, failuresInARow);
    },
    [createdStatus],
  );
}
