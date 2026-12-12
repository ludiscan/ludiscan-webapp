import {
  cellCenter,
  cellIntensity,
  createHeatField,
  pathLength,
  playerPosition,
  pointOnPath,
  prewarmHeatField,
  recordedEvents,
  stepHeatField,
} from './heatField';
import { HEAT_FIELD, SAMPLE_EVENTS_PER_SECOND, SAMPLE_PLAYERS, SCENE_BOXES } from './sceneConfig';

import type { PathPoint, SamplePlayer } from './sceneConfig';

const STRAIGHT_PATH: readonly PathPoint[] = [
  { x: 0, z: 10 },
  { x: 0, z: 20 },
];
const WALKER: SamplePlayer = { path: STRAIGHT_PATH, speed: 1, phase: 0, lateralOffset: 0, wobbleAmplitude: 0, wobbleSpeed: 0 };
const STEP_SECONDS = 0.1;

function total(values: Float32Array): number {
  return values.reduce((sum, value) => sum + value, 0);
}

describe('path', () => {
  it('measures the length of a path', () => {
    expect(pathLength(STRAIGHT_PATH)).toBe(10);
  });

  it('finds a point along the path and clamps past the end', () => {
    expect(pointOnPath(4, STRAIGHT_PATH).point).toEqual({ x: 0, z: 14 });
    expect(pointOnPath(99, STRAIGHT_PATH).point).toEqual({ x: 0, z: 20 });
  });

  it('walks a player back and forth along the path', () => {
    expect(playerPosition(WALKER, 4).z).toBeCloseTo(14);
    expect(playerPosition(WALKER, 10).z).toBeCloseTo(20);
    expect(playerPosition(WALKER, 14).z).toBeCloseTo(16);
    expect(playerPosition(WALKER, 20).z).toBeCloseTo(10);
  });

  it('keeps every sample player within reach of the heat field', () => {
    const reach = HEAT_FIELD.depositRadius;
    for (const player of SAMPLE_PLAYERS) {
      for (let time = 0; time < 120; time += 1) {
        const { x, z } = playerPosition(player, time);
        expect(x).toBeGreaterThan(HEAT_FIELD.minX - reach);
        expect(x).toBeLessThan(HEAT_FIELD.maxX + reach);
        expect(z).toBeGreaterThan(HEAT_FIELD.minZ - reach);
        expect(z).toBeLessThan(HEAT_FIELD.maxZ + reach);
      }
    }
  });
});

describe('heat field', () => {
  it('starts empty and hidden', () => {
    const field = createHeatField();
    expect(total(field.values)).toBe(0);
    expect(cellIntensity(field, 0)).toBe(0);
  });

  it('marks cells under boxes as blocked and never heats them', () => {
    const field = createHeatField();
    const box = SCENE_BOXES[0];
    const blockedIndexes: number[] = [];
    for (let row = 0; row < field.rows; row++) {
      for (let col = 0; col < field.cols; col++) {
        const center = cellCenter(col, row);
        const inside = center.x >= box.x && center.x <= box.x + box.width && center.z >= box.z && center.z <= box.z + box.depth;
        if (inside) blockedIndexes.push(row * field.cols + col);
      }
    }
    expect(blockedIndexes.length).toBeGreaterThan(0);
    prewarmHeatField(field);
    for (const index of blockedIndexes) {
      expect(field.blocked[index]).toBe(1);
      expect(field.values[index]).toBe(0);
    }
  });

  it('heats the floor where a player walks', () => {
    const field = createHeatField([]);
    stepHeatField(field, STEP_SECONDS, [WALKER]);
    expect(total(field.values)).toBeGreaterThan(0);
    expect(field.elapsed).toBeCloseTo(STEP_SECONDS);
  });

  it('cools down over time once nobody walks there', () => {
    const field = createHeatField([]);
    stepHeatField(field, STEP_SECONDS, [WALKER]);
    const before = total(field.values);
    stepHeatField(field, HEAT_FIELD.decaySeconds, []);
    expect(total(field.values)).toBeCloseTo(before / Math.E, 4);
  });

  it('keeps changing while it runs', () => {
    const field = createHeatField();
    prewarmHeatField(field);
    const before = Float32Array.from(field.values);
    stepHeatField(field, 1);
    expect(field.values.some((value, index) => value !== before[index])).toBe(true);
  });

  it('shows a trail after prewarming, with intensity between 0 and 1', () => {
    const field = createHeatField();
    prewarmHeatField(field);
    const intensities = Array.from(field.values, (_, index) => cellIntensity(field, index));
    expect(intensities.some((value) => value > 0)).toBe(true);
    expect(Math.min(...intensities)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...intensities)).toBeLessThanOrEqual(1);
  });

  it('ignores a non-positive step', () => {
    const field = createHeatField();
    stepHeatField(field, 0);
    expect(field.elapsed).toBe(0);
  });

  it('counts recorded events from the elapsed time and the player count', () => {
    const field = createHeatField();
    stepHeatField(field, 2);
    expect(recordedEvents(field)).toBe(2 * SAMPLE_EVENTS_PER_SECOND * SAMPLE_PLAYERS.length);
  });
});
