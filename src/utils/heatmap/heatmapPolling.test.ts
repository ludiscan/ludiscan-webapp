import { nextHeatmapPollDelay } from './heatmapPolling';

import type { HeatmapTask } from '@src/modeles/heatmaptask';

const ONE_MINUTE_MS = 60_000;
/** 1クラス分の問い合わせを、1分あたりここまでに収める */
const MAX_CLASS_CHECKS = 1000;
const CLASS_VIEWERS = 30;

const NOW = 1_000_000;

const loaded = (status: HeatmapTask['status'], checkCount: number, errorCount = 0) => ({
  data: { status } as HeatmapTask,
  status: 'success' as const,
  dataUpdateCount: checkCount,
  errorUpdateCount: errorCount,
  dataUpdatedAt: NOW,
  errorUpdatedAt: 0,
});

/** 最後に取得できてから failingForMs たったところで、また失敗した状態 */
const failing = (failingForMs: number, data: HeatmapTask | null = null) => ({
  data,
  status: 'error' as const,
  dataUpdateCount: 0,
  errorUpdateCount: 5,
  dataUpdatedAt: NOW - failingForMs,
  errorUpdatedAt: NOW,
});

const notLoadedYet = { ...loaded('pending', 0), data: null };

describe('nextHeatmapPollDelay', () => {
  test('最初は短い間隔で確かめ、だんだん延ばすこと', () => {
    const delays = [1, 2, 3].map((count) => nextHeatmapPollDelay(loaded('processing', count), 'pending'));

    expect(delays).toEqual([500, 1000, 2000]);
  });

  test('間隔に上限があること', () => {
    expect(nextHeatmapPollDelay(loaded('pending', 100), 'pending')).toBe(2000);
  });

  test('まだ一度も確かめていないときは最短の間隔になること', () => {
    expect(nextHeatmapPollDelay(notLoadedYet, 'pending')).toBe(500);
  });

  test.each(['completed', 'failed'] as const)('%s になったら確かめるのをやめること', (status) => {
    expect(nextHeatmapPollDelay(loaded(status, 1), 'pending')).toBe(false);
  });

  test('タスクがないときは確かめないこと', () => {
    expect(nextHeatmapPollDelay(notLoadedYet, undefined)).toBe(false);
  });

  test('失敗が続くほど間隔を延ばし、上限で止めること', () => {
    const delays = [1000, 4000, 9000, 60_000].map((failingFor) => nextHeatmapPollDelay(failing(failingFor), 'pending'));

    expect(delays).toEqual([2000, 4000, 9000, 30_000]);
  });

  test('一度取得できたあとの失敗でも間隔を延ばすこと', () => {
    expect(nextHeatmapPollDelay(failing(8000, { status: 'processing' } as HeatmapTask), 'pending')).toBe(8000);
  });

  test('失敗のあとに取得できたら元の間隔に戻ること', () => {
    expect(nextHeatmapPollDelay(loaded('processing', 1, 6), 'pending')).toBe(2000);
  });

  test('1クラス30人が1分間待っても、問い合わせが増えすぎないこと', () => {
    let elapsed = 0;
    let checks = 0;
    while (elapsed < ONE_MINUTE_MS) {
      checks += 1;
      elapsed += nextHeatmapPollDelay(loaded('processing', checks), 'pending') as number;
    }

    expect(checks * CLASS_VIEWERS).toBeLessThan(MAX_CLASS_CHECKS);
  });
});
