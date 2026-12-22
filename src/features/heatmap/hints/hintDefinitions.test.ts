import { readFileSync } from 'fs';
import { join } from 'path';

import { hintDefinitions } from './hintDefinitions';

const PUBLIC_DIR = join(process.cwd(), 'public');
const MAX_VIDEO_BYTES = 4_000_000;
const UINT32_BYTES = 4;

/** mp4 の pasp（1画素の横と縦の比）を読む。ないときは正方形として表示される */
function readPixelAspect(video: Buffer): [horizontal: number, vertical: number] {
  const start = video.indexOf('pasp');
  if (start < 0) return [1, 1];
  const horizontal = start + 'pasp'.length;
  return [video.readUInt32BE(horizontal), video.readUInt32BE(horizontal + UINT32_BYTES)];
}

describe('hintDefinitions', () => {
  const videoPaths = hintDefinitions.flatMap(({ videoPath }) => videoPath ?? []);

  test('動画のあるヒントが3つあること', () => {
    expect(videoPaths).toHaveLength(3);
  });

  test.each(videoPaths)('%s が置いてあり、重すぎず、伸び縮みせずに表示されること', (videoPath) => {
    const video = readFileSync(join(PUBLIC_DIR, videoPath));
    const [horizontal, vertical] = readPixelAspect(video);

    expect(video.length).toBeLessThan(MAX_VIDEO_BYTES);
    expect(horizontal).toBe(vertical);
  });
});
