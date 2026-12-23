import { BackSide, FrontSide, Mesh, MeshBasicMaterial, PlaneGeometry, SkinnedMesh } from 'three';

import { canAccelerateRaycast } from './canAccelerateRaycast';

import type { Side } from 'three';

const FACE_VERTICES = 3;

/** 2つの面を持つメッシュに、マテリアルを面ごとに割り当てる */
function createMesh(sides: Side[], assignedFaces: number): Mesh {
  const geometry = new PlaneGeometry(1, 1);
  for (let face = 0; face < assignedFaces; face++) geometry.addGroup(face * FACE_VERTICES, FACE_VERTICES, face);
  return new Mesh(
    geometry,
    sides.map((side) => new MeshBasicMaterial({ side })),
  );
}

describe('canAccelerateRaycast', () => {
  test('マテリアルが1つのメッシュは対象にすること', () => {
    expect(canAccelerateRaycast(new Mesh(new PlaneGeometry(), new MeshBasicMaterial()))).toBe(true);
  });

  test('骨で動くメッシュは対象にしないこと', () => {
    expect(canAccelerateRaycast(new SkinnedMesh(new PlaneGeometry(), new MeshBasicMaterial()))).toBe(false);
  });

  test.each<[string, Side[], number, boolean]>([
    ['全部の面に割り当てられ、面の向きが同じ', [FrontSide, FrontSide], 2, true],
    ['面の向きが違う', [BackSide, FrontSide], 2, false],
    ['一部の面にしか割り当てられていない', [FrontSide, FrontSide], 1, false],
    ['割り当てがない', [FrontSide, FrontSide], 0, false],
    ['割り当て先のマテリアルがない', [FrontSide], 2, false],
  ])('マテリアルが複数で、%sとき', (_, sides, assignedFaces, expected) => {
    expect(canAccelerateRaycast(createMesh(sides, assignedFaces))).toBe(expected);
  });
});
