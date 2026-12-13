import type { SceneContext } from '@src/utils/landing/drawScene';

export type RecordedCall = { name: string; args: unknown[]; fillStyle: unknown; globalAlpha: number };

/** テスト用: 描画の呼び出しを記録するだけの Canvas 2D の代役 */
export function createRecordingContext(charWidth: number): { ctx: SceneContext; calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  const state = { fillStyle: '' as unknown, strokeStyle: '' as unknown, globalAlpha: 1, lineWidth: 1, font: '', textBaseline: 'alphabetic' };
  const record =
    (name: string) =>
    (...args: unknown[]) => {
      calls.push({ name, args, fillStyle: state.fillStyle, globalAlpha: state.globalAlpha });
    };
  const methods = {
    beginPath: record('beginPath'),
    closePath: record('closePath'),
    moveTo: record('moveTo'),
    lineTo: record('lineTo'),
    arcTo: record('arcTo'),
    arc: record('arc'),
    fill: record('fill'),
    stroke: record('stroke'),
    fillRect: record('fillRect'),
    fillText: record('fillText'),
    measureText: (text: string) => ({ width: text.length * charWidth }),
    createLinearGradient: () => ({ addColorStop: record('addColorStop') }),
  };
  return { ctx: Object.assign(state, methods) as unknown as SceneContext, calls };
}
