import { createSceneView, projectPoint, resolveHorizonY } from './projection';
import { SCENE_CAMERA, SCENE_HORIZON } from './sceneConfig';

const WIDTH = 1200;
const HEIGHT = 800;

describe('resolveHorizonY', () => {
  it('places the horizon by ratio when the text block is short', () => {
    expect(resolveHorizonY(HEIGHT, 0)).toBe(HEIGHT * SCENE_HORIZON.ratio);
  });

  it('moves the horizon below the text block when the text is tall', () => {
    const contentBottom = HEIGHT * SCENE_HORIZON.ratio + 100;
    expect(resolveHorizonY(HEIGHT, contentBottom)).toBe(contentBottom + SCENE_HORIZON.gapBelowContent);
  });
});

describe('projectPoint', () => {
  const view = createSceneView(WIDTH, HEIGHT / 2);

  it('puts points at eye height on the horizon line', () => {
    expect(projectPoint(view, 3, SCENE_CAMERA.height, 10)?.y).toBeCloseTo(view.horizonY);
  });

  it('puts floor points below the horizon, closer points lower', () => {
    const near = projectPoint(view, 0, 0, 5);
    const far = projectPoint(view, 0, 0, 50);
    expect(far?.y).toBeGreaterThan(view.horizonY);
    expect(near?.y).toBeGreaterThan(far?.y ?? Infinity);
  });

  it('converges distant points toward the vanishing point', () => {
    const near = projectPoint(view, 4, 0, 5);
    const far = projectPoint(view, 4, 0, 500);
    expect(Math.abs((far?.x ?? 0) - view.centerX)).toBeLessThan(Math.abs((near?.x ?? 0) - view.centerX));
  });

  it('returns null for points closer than the near clip', () => {
    expect(projectPoint(view, 0, 0, SCENE_CAMERA.nearClip / 2)).toBeNull();
  });

  it('keeps a minimum focal length on narrow screens', () => {
    expect(createSceneView(SCENE_CAMERA.minFocalWidth / 2, 100).focal).toBe(SCENE_CAMERA.minFocalWidth * SCENE_CAMERA.focalRatio);
  });
});
