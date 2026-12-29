import { BackSide, DoubleSide, FrontSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Raycaster, SkinnedMesh, Vector3 } from 'three';

import { withAcceleratedRaycast } from './withAcceleratedRaycast';

import type { Object3D, Side } from 'three';

const TERRAIN_SIZE = 100;
const TERRAIN_SEGMENTS = 20;
const RAY_HEIGHT = 1000;
const RAY_STEP = 3.7;
const HIT_DIGITS = 6;
const MISSED: number[] = [];
const DOWN = new Vector3(0, -1, 0);

function createTerrain(side: Side = FrontSide): Mesh {
  const geometry = new PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, TERRAIN_SEGMENTS, TERRAIN_SEGMENTS);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) position.setY(i, Math.sin(i) * 5);
  return new Mesh(geometry, new MeshBasicMaterial({ side }));
}

function castGrid(group: Object3D, firstHitOnly: boolean): number[][] {
  const raycaster = new Raycaster();
  raycaster.firstHitOnly = firstHitOnly;
  const hits: number[][] = [];
  for (let x = -TERRAIN_SIZE; x <= TERRAIN_SIZE; x += RAY_STEP) {
    for (let z = -TERRAIN_SIZE; z <= TERRAIN_SIZE; z += RAY_STEP) {
      raycaster.set(new Vector3(x, RAY_HEIGHT, z), DOWN);
      const hit = raycaster.intersectObject(group, true)[0];
      hits.push(hit ? hit.point.toArray() : MISSED);
    }
  }
  return hits;
}

describe('withAcceleratedRaycast', () => {
  test.each([
    ['表', FrontSide],
    ['裏', BackSide],
    ['両面', DoubleSide],
  ])('%sの面で、通常の当たり判定と同じ位置に当たること', (_, side) => {
    const group = new Group();
    const lower = createTerrain(side);
    const upper = createTerrain(side);
    upper.position.set(20, 30, -10);
    upper.rotation.set(0.2, 0.5, 0.1);
    upper.scale.setScalar(0.5);
    if (side === BackSide) [lower, upper].forEach((mesh) => mesh.geometry.scale(1, 1, -1));
    group.add(lower, upper);
    group.position.set(5, -7, 3);
    group.scale.setScalar(0.5);
    group.updateMatrixWorld(true);

    const normal = castGrid(group, false);
    const accelerated = withAcceleratedRaycast(group, () => castGrid(group, true));

    expect(normal.some((hit) => hit !== MISSED)).toBe(true);
    expect(accelerated).toEqual(normal.map((hit) => hit.map((value) => expect.closeTo(value, HIT_DIGITS) as number)));
  });

  test.each<[string, Side[], number[]]>([
    ['同じ面の向き', [FrontSide, FrontSide], [0.5, 0.5]],
    ['違う面の向き', [BackSide, FrontSide], [0.5, 0.5]],
    ['一部の面だけへの割り当て', [FrontSide], [0.5]],
    ['割り当てなし', [FrontSide, FrontSide], []],
  ])('マテリアルが複数で%sでも、通常の当たり判定と同じ位置に当たること', (_, sides, shares) => {
    const mesh = createTerrain();
    const vertexCount = mesh.geometry.index!.count;
    let start = 0;
    shares.forEach((share, materialIndex) => {
      mesh.geometry.addGroup(start, vertexCount * share, materialIndex);
      start += vertexCount * share;
    });
    mesh.material = sides.map((side) => new MeshBasicMaterial({ side }));

    const normal = castGrid(mesh, false);
    const accelerated = withAcceleratedRaycast(mesh, () => castGrid(mesh, true));

    expect(accelerated).toEqual(normal.map((hit) => hit.map((value) => expect.closeTo(value, HIT_DIGITS) as number)));
  });

  test('マテリアルが1つで groups が一部の面だけでも、通常の当たり判定と同じ位置に当たること', () => {
    const mesh = createTerrain();
    mesh.geometry.addGroup(0, mesh.geometry.index!.count / 2, 0);

    const normal = castGrid(mesh, false);
    const accelerated = withAcceleratedRaycast(mesh, () => castGrid(mesh, true));

    expect(accelerated).toEqual(normal.map((hit) => hit.map((value) => expect.closeTo(value, HIT_DIGITS) as number)));
  });

  test('終わったら元の当たり判定に戻すこと', () => {
    const mesh = createTerrain();
    const original = mesh.raycast;

    expect(() =>
      withAcceleratedRaycast(mesh, () => {
        expect(mesh.raycast).not.toBe(original);
        throw new Error('failed');
      }),
    ).toThrow('failed');

    expect(mesh.raycast).toBe(original);
  });

  test('頂点の並びを変えず、木を作り直さないこと', () => {
    const mesh = createTerrain();
    const indexBefore = Array.from(mesh.geometry.index!.array);

    withAcceleratedRaycast(mesh, () => undefined);
    const tree = mesh.geometry.boundsTree;
    withAcceleratedRaycast(mesh, () => undefined);

    expect(Array.from(mesh.geometry.index!.array)).toEqual(indexBefore);
    expect(tree).toBeDefined();
    expect(mesh.geometry.boundsTree).toBe(tree);
  });

  test('骨で動くメッシュは通常の当たり判定のままにすること', () => {
    const { geometry, material } = createTerrain();
    const skinned = new SkinnedMesh(geometry, material);
    const original = skinned.raycast;

    const duringCallback = withAcceleratedRaycast(skinned, () => skinned.raycast);

    expect(duringCallback).toBe(original);
    expect(geometry.boundsTree).toBeUndefined();
  });
});
