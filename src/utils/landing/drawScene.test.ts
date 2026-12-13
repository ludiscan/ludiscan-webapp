import {
  buildHeatPalette,
  buildSceneLayout,
  drawBackdrop,
  drawBoxes,
  drawHeatCells,
  drawTag,
  parseHexColor,
  sceneColorsFromTheme,
  withAlpha,
} from './drawScene';
import { cellIntensity, createHeatField, prewarmHeatField } from './heatField';
import { resolveHorizonY } from './projection';
import { HEAT_COLORS, SCENE_BOXES, SCENE_NARROW, SCENE_TAG } from './sceneConfig';
import { createRecordingContext } from './testContext';

import themes from '@src/modeles/theme';

const WIDTH = 1280;
const HEIGHT = 720;
const CHAR_WIDTH = 6;
const colors = sceneColorsFromTheme(themes.slateEmber.dark);

function createLayout() {
  const field = createHeatField();
  prewarmHeatField(field);
  return { field, layout: buildSceneLayout(WIDTH, HEIGHT, resolveHorizonY(HEIGHT, 0), field) };
}

describe('colors', () => {
  it('parses hex colors and adds alpha', () => {
    expect(parseHexColor('#3B8FD9')).toEqual([59, 143, 217]);
    expect(parseHexColor('rgb(0, 0, 0)')).toBeNull();
    expect(withAlpha('#000000', 0.5)).toBe('rgba(0, 0, 0, 0.5)');
    expect(withAlpha('rgb(1, 2, 3)', 0.5)).toBe('rgb(1, 2, 3)');
  });

  it('builds a palette that ends at the hottest color', () => {
    const palette = buildHeatPalette();
    const [r, g, b] = parseHexColor(HEAT_COLORS.high) ?? [];
    expect(palette).toHaveLength(HEAT_COLORS.levels + 1);
    expect(palette[0]).toBe('');
    expect(palette[HEAT_COLORS.levels]).toBe(`rgba(${r}, ${g}, ${b}, ${HEAT_COLORS.alpha})`);
  });

  it('takes scene colors from the theme', () => {
    const light = sceneColorsFromTheme(themes.slateEmber.light);
    expect(colors.background).toBe(themes.slateEmber.dark.colors.background.default);
    expect(light.background).toBe(themes.slateEmber.light.colors.background.default);
  });
});

describe('scene layout', () => {
  it('keeps every visible cell below the horizon', () => {
    const { layout } = createLayout();
    const visible = layout.cellVisible.reduce((sum, value) => sum + value, 0);
    expect(visible).toBeGreaterThan(0);
    layout.cellVisible.forEach((isVisible, index) => {
      if (!isVisible) return;
      for (let corner = 0; corner < 4; corner++) {
        expect(layout.cellQuads[index * 8 + corner * 2 + 1]).toBeGreaterThan(layout.view.horizonY);
      }
    });
  });
});

describe('drawing', () => {
  it('fills the background first', () => {
    const { layout } = createLayout();
    const { ctx, calls } = createRecordingContext(CHAR_WIDTH);
    drawBackdrop(ctx, layout, colors);
    const first = calls.find((call) => call.name === 'fillRect');
    expect(first?.args).toEqual([0, 0, WIDTH, HEIGHT]);
    expect(first?.fillStyle).toBe(colors.background);
    expect(calls.some((call) => call.name === 'stroke')).toBe(true);
  });

  it('draws one quad per visible heated cell, batched by color', () => {
    const { field, layout } = createLayout();
    const { ctx, calls } = createRecordingContext(CHAR_WIDTH);
    const palette = buildHeatPalette();
    const drawn = drawHeatCells(ctx, layout, field, palette);
    const expected = Array.from(layout.cellVisible).filter((isVisible, index) => isVisible && cellIntensity(field, index) > 0).length;
    expect(drawn).toBe(expected);
    expect(drawn).toBeGreaterThan(0);
    expect(calls.filter((call) => call.name === 'moveTo')).toHaveLength(drawn);
    const fills = calls.filter((call) => call.name === 'fill');
    expect(fills.length).toBeLessThanOrEqual(HEAT_COLORS.levels);
    fills.forEach((call) => expect(palette).toContain(call.fillStyle));
  });

  it('draws nothing for an empty field', () => {
    const field = createHeatField();
    const layout = buildSceneLayout(WIDTH, HEIGHT, resolveHorizonY(HEIGHT, 0), field);
    const { ctx, calls } = createRecordingContext(CHAR_WIDTH);
    expect(drawHeatCells(ctx, layout, field, buildHeatPalette())).toBe(0);
    expect(calls.filter((call) => call.name === 'fill')).toHaveLength(0);
  });

  it('draws every box', () => {
    const { layout } = createLayout();
    const { ctx, calls } = createRecordingContext(CHAR_WIDTH);
    drawBoxes(ctx, layout, colors);
    // 1 つの箱につき 4 面を塗る
    expect(calls.filter((call) => call.name === 'fill')).toHaveLength(SCENE_BOXES.length * 4);
  });

  it('keeps boxes below the horizon on narrow screens so they stay clear of the text', () => {
    const field = createHeatField();
    const horizonY = resolveHorizonY(HEIGHT, 0);
    const layout = buildSceneLayout(SCENE_NARROW.maxWidth, HEIGHT, horizonY, field);
    const { ctx, calls } = createRecordingContext(CHAR_WIDTH);
    drawBoxes(ctx, layout, colors);
    const ys = calls.filter((call) => call.name === 'moveTo' || call.name === 'lineTo').map((call) => call.args[1] as number);
    expect(ys.length).toBeGreaterThan(0);
    expect(Math.min(...ys)).toBeGreaterThan(horizonY);
  });

  it('lets tall boxes rise above the horizon on wide screens', () => {
    const { layout } = createLayout();
    const { ctx, calls } = createRecordingContext(CHAR_WIDTH);
    drawBoxes(ctx, layout, colors);
    const ys = calls.filter((call) => call.name === 'moveTo' || call.name === 'lineTo').map((call) => call.args[1] as number);
    expect(Math.min(...ys)).toBeLessThan(layout.view.horizonY);
  });

  it('draws the tag label next to its anchor', () => {
    const { layout } = createLayout();
    const { ctx, calls } = createRecordingContext(CHAR_WIDTH);
    drawTag(ctx, layout, colors, { x: 0, z: 10 }, SCENE_TAG.label, 'monospace');
    const text = calls.find((call) => call.name === 'fillText');
    expect(text?.args[0]).toBe(SCENE_TAG.label);
    expect(text?.fillStyle).toBe(colors.tagText);
  });

  it('skips the tag when its anchor is behind the camera', () => {
    const { layout } = createLayout();
    const { ctx, calls } = createRecordingContext(CHAR_WIDTH);
    drawTag(ctx, layout, colors, { x: 0, z: 0 }, SCENE_TAG.label, 'monospace');
    expect(calls).toHaveLength(0);
  });
});
