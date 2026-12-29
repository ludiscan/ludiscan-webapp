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

  test.each<[string, number, boolean]>([
    ['全部の面にある', 2, true],
    ['一部の面にしかない', 1, false],
  ])('マテリアルが1つで、groups が%sとき', (_, assignedFaces, expected) => {
    const mesh = createMesh([FrontSide], assignedFaces);
    mesh.material = new MeshBasicMaterial();
    expect(canAccelerateRaycast(mesh)).toBe(expected);
  });

  test.each<[string, Side[], number]>([
    ['全部の面に割り当てられ、面の向きが同じ', [FrontSide, FrontSide], 2],
    ['面の向きが違う', [BackSide, FrontSide], 2],
    ['一部の面にしか割り当てられていない', [FrontSide, FrontSide], 1],
    ['割り当てがない', [FrontSide, FrontSide], 0],
  ])('マテリアルが複数で、%sときも対象にすること', (_, sides, assignedFaces) => {
    expect(canAccelerateRaycast(createMesh(sides, assignedFaces))).toBe(true);
  });
});
