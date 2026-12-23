import { nextHeatmapPollDelay } from './heatmapPolling';

const ONE_MINUTE_MS = 60_000;
/** 1クラス分の問い合わせを、1分あたりここまでに収める */
const MAX_CLASS_CHECKS = 1000;
const CLASS_VIEWERS = 30;

describe('nextHeatmapPollDelay', () => {
  test('最初は短い間隔で確かめ、だんだん延ばすこと', () => {
    const delays = [1, 2, 3].map((count) => nextHeatmapPollDelay('processing', count, 0));

    expect(delays).toEqual([500, 1000, 2000]);
  });

  test('間隔に上限があること', () => {
    expect(nextHeatmapPollDelay('pending', 100, 0)).toBe(2000);
  });

  test('まだ一度も確かめていないときは最短の間隔になること', () => {
    expect(nextHeatmapPollDelay('pending', 0, 0)).toBe(500);
  });

  test('続けて失敗するほど間隔を延ばし、上限で止めること', () => {
    const delays = [1, 2, 3, 4, 5, 6].map((failures) => nextHeatmapPollDelay('processing', 10, failures));

    expect(delays).toEqual([2000, 4000, 8000, 16_000, 30_000, 30_000]);
  });

  test.each(['completed', 'failed'] as const)('%s になったら確かめるのをやめること', (status) => {
    expect(nextHeatmapPollDelay(status, 1, 0)).toBe(false);
  });

  test('タスクがないときは確かめないこと', () => {
    expect(nextHeatmapPollDelay(undefined, 0, 0)).toBe(false);
  });

  test('1クラス30人が1分間待っても、問い合わせが増えすぎないこと', () => {
    let elapsed = 0;
    let checks = 0;
    while (elapsed < ONE_MINUTE_MS) {
      checks += 1;
      elapsed += nextHeatmapPollDelay('processing', checks, 0) as number;
    }

    expect(checks * CLASS_VIEWERS).toBeLessThan(MAX_CLASS_CHECKS);
  });
});
