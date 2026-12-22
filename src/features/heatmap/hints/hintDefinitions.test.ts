import { existsSync, statSync } from 'fs';
import { join } from 'path';

import { hintDefinitions } from './hintDefinitions';

const PUBLIC_DIR = join(process.cwd(), 'public');
const MAX_VIDEO_BYTES = 4_000_000;

describe('hintDefinitions', () => {
  const videoPaths = hintDefinitions.flatMap(({ videoPath }) => videoPath ?? []);

  test('動画のあるヒントが3つあること', () => {
    expect(videoPaths).toHaveLength(3);
  });

  test.each(videoPaths)('%s が置いてあり、重すぎないこと', (videoPath) => {
    const file = join(PUBLIC_DIR, videoPath);

    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeLessThan(MAX_VIDEO_BYTES);
  });
});
