import { QueryClient, QueryClientProvider, focusManager } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';

import { useEmbedHeatmapDataService } from './EmbedHeatmapDataService';
import { useOnlineHeatmapDataService } from './HeatmapDataService';

import type { HeatmapTask } from '@src/modeles/heatmaptask';
import type { ReactNode } from 'react';

const PROJECT_ID = 1;
const TASK_ID = 10;
const TASK_PATH = '/api/v0.1/heatmap/tasks/{task_id}';
const TWO_MINUTES_MS = 120_000;

const taskOf = (status: HeatmapTask['status']) => ({ taskId: TASK_ID, status }) as HeatmapTask;

const getTask = jest.fn();
const mockApiClient = {
  GET: async (path: string) => (path === TASK_PATH ? getTask() : { data: { id: PROJECT_ID, is2D: false } }),
  POST: async () => ({ data: taskOf('pending') }),
};

jest.mock('@src/hooks/useAuth', () => ({ useAuth: () => ({ isAuthorized: true, ready: true }) }));
jest.mock('@src/modeles/ApiClientContext', () => ({ useApiClient: () => mockApiClient }));
jest.mock('@src/modeles/qeury', () => ({ createClient: () => mockApiClient, createEmbedClient: () => mockApiClient }));

const viewers = [
  ['ログインした人の画面', () => useOnlineHeatmapDataService(PROJECT_ID, null, false)],
  ['埋め込みの画面', () => useEmbedHeatmapDataService(PROJECT_ID, undefined, 'token')],
] as const;

describe.each(viewers)('ヒートマップの完了待ち: %s', (_name, useDataService) => {
  let queryClient: QueryClient;

  const waitFor = (durationMs: number) => act(() => jest.advanceTimersByTimeAsync(durationMs));
  const openViewer = async () => {
    const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
    const view = renderHook(useDataService, { wrapper });
    await waitFor(0);
    return view;
  };

  beforeEach(() => {
    jest.useFakeTimers();
    getTask.mockReset();
    // retry はアプリの設定と同じ
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });
  });
  afterEach(() => {
    focusManager.setFocused(undefined);
    queryClient.clear();
    jest.useRealTimers();
  });

  test('完了したら結果を返し、確かめるのをやめること', async () => {
    getTask.mockResolvedValueOnce({ data: taskOf('pending') });
    getTask.mockResolvedValueOnce({ data: taskOf('processing') });
    getTask.mockResolvedValue({ data: taskOf('completed') });

    const { result, unmount } = await openViewer();
    await waitFor(TWO_MINUTES_MS);

    expect(result.current.task?.status).toBe('completed');
    expect(getTask).toHaveBeenCalledTimes(3);
    unmount();
  });

  test('取得が一度も成功しないときは、問い合わせがまばらになること', async () => {
    getTask.mockResolvedValue({ error: new Error('unavailable') });

    const { unmount } = await openViewer();
    await waitFor(TWO_MINUTES_MS);

    // 1回の失敗につき、クエリのやり直しを含めて2回問い合わせる
    expect(getTask.mock.calls.length).toBeLessThanOrEqual(16);
    unmount();
  });

  test('失敗が続いたあとでも、取得できるようになれば完了まで確かめること', async () => {
    const failures = 6;
    for (let i = 0; i < failures; i += 1) getTask.mockResolvedValueOnce({ error: new Error('unavailable') });
    getTask.mockResolvedValueOnce({ data: taskOf('processing') });
    getTask.mockResolvedValue({ data: taskOf('completed') });

    const { result, unmount } = await openViewer();
    await waitFor(TWO_MINUTES_MS);

    expect(result.current.task?.status).toBe('completed');
    expect(getTask).toHaveBeenCalledTimes(failures + 2);
    unmount();
  });

  test('復旧したあとの1回だけの失敗では、長く待たせないこと', async () => {
    const respond = (count: number, response: unknown) => {
      for (let i = 0; i < count; i += 1) getTask.mockResolvedValueOnce(response);
    };
    const failure = { error: new Error('unavailable') };
    respond(8, failure);
    respond(5, { data: taskOf('processing') });
    respond(2, failure);
    getTask.mockResolvedValue({ data: taskOf('completed') });

    const { result, unmount } = await openViewer();
    while (getTask.mock.calls.length < 15) await waitFor(100);
    await waitFor(5000);

    expect(result.current.task?.status).toBe('completed');
    unmount();
  });

  test.each([0, 8])('タブを裏に置いて戻った直後の1回だけの失敗では、長く待たせないこと（その前に%i回断られていた場合）', async (earlierFailures) => {
    const failure = { error: new Error('unavailable') };
    for (let i = 0; i < earlierFailures; i += 1) getTask.mockResolvedValueOnce(failure);
    getTask.mockResolvedValue({ data: taskOf('processing') });
    const { result, unmount } = await openViewer();
    await waitFor(TWO_MINUTES_MS);
    act(() => focusManager.setFocused(false));
    await waitFor(TWO_MINUTES_MS);
    getTask.mockReset();
    getTask.mockResolvedValueOnce(failure);
    getTask.mockResolvedValueOnce(failure);
    getTask.mockResolvedValue({ data: taskOf('completed') });

    act(() => focusManager.setFocused(true));
    while (getTask.mock.calls.length < 2) await waitFor(100);
    await waitFor(5000);

    expect(result.current.task?.status).toBe('completed');
    unmount();
  });
});
