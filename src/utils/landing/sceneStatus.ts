import type { HeatField } from '@src/utils/landing/heatField';

import { playerPosition, recordedEvents } from '@src/utils/landing/heatField';
import { READOUT_POSITION_DIGITS, SAMPLE_PLAYERS, TRACKED_PLAYER_INDEX } from '@src/utils/landing/sceneConfig';

/** 読み出しに出す、いまのシーンの状態 */
export type SceneStatus = {
  /** 追いかけているプレイヤーの位置 (x y z) */
  position: string;
  /** これまでに記録された位置ログの数 */
  events: number;
};

/** 床の高さ (プレイヤーは床の上を歩く) */
const FLOOR_Y = 0;

export function readSceneStatus(field: HeatField): SceneStatus {
  const { x, z } = playerPosition(SAMPLE_PLAYERS[TRACKED_PLAYER_INDEX], field.elapsed);
  return {
    position: [x, FLOOR_Y, z].map((value) => value.toFixed(READOUT_POSITION_DIGITS)).join(' '),
    events: recordedEvents(field),
  };
}
