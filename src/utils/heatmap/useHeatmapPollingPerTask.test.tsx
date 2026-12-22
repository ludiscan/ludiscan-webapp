import { Query, QueryClient } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';

import { useHeatmapPolling } from './useHeatmapPolling';

import type { HeatmapTask } from '@src/modeles/heatmaptask';

const processing = { taskId: 1, status: 'processing' } as HeatmapTask;

/** 取得に成功した、または失敗した直後のクエリの状態を作る */
const createTaskQuery = (name: string) => {
  const query = new Query<HeatmapTask | null>({ client: new QueryClient(), queryKey: [name], queryHash: name });
  const succeed = () => query.setState({ ...query.state, status: 'success', data: processing, dataUpdateCount: query.state.dataUpdateCount + 1 });
  const fail = () => query.setState({ ...query.state, status: 'error', errorUpdateCount: query.state.errorUpdateCount + 1 });
  return { query, succeed, fail };
};

describe('useHeatmapPolling', () => {
  test('続けて失敗した回数を、タスクごとに分けて数えること', () => {
    const { result } = renderHook(() => useHeatmapPolling('pending'));
    const nextDelay = (task: ReturnType<typeof createTaskQuery>) => result.current(task.query);
    const first = createTaskQuery('first');
    const second = createTaskQuery('second');

    for (let i = 0; i < 4; i += 1) {
      first.fail();
      nextDelay(first);
    }
    first.succeed();
    nextDelay(first);
    first.fail();
    expect(nextDelay(first)).toBe(2000);

    // 別のタスクへ切り替えて、失敗しているまま戻る
    second.succeed();
    nextDelay(second);
    first.fail();

    expect(nextDelay(first)).toBe(4000);
  });
});
