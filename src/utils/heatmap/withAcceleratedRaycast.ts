import { acceleratedRaycast, MeshBVH } from 'three-mesh-bvh';

import { canAccelerateRaycast } from './canAccelerateRaycast';

import type { Mesh, Object3D } from 'three';
import type { MeshBVHOptions } from 'three-mesh-bvh';

/** indirect: 元の頂点の並びを変えずに木だけを作る。ライブラリの型定義には載っていないので、ここで足す */
const TREE_OPTIONS: MeshBVHOptions & { indirect: boolean } = { indirect: true };

/**
 * callback の間だけ、group の中のメッシュの当たり判定を、検索用の木（BVH）を使う速いものに切り替える。
 * 木はジオメトリに残るので、同じモデルでの2回目からは作り直さない。
 */
export function withAcceleratedRaycast<T>(group: Object3D, callback: () => T): T {
  const meshes: Mesh[] = [];
  group.traverse((object) => {
    if (canAccelerateRaycast(object)) meshes.push(object);
  });
  const originalRaycasts = meshes.map((mesh) => mesh.raycast);

  meshes.forEach((mesh) => {
    mesh.geometry.boundsTree ??= new MeshBVH(mesh.geometry, TREE_OPTIONS);
    mesh.raycast = acceleratedRaycast;
  });
  try {
    return callback();
  } finally {
    meshes.forEach((mesh, index) => {
      mesh.raycast = originalRaycasts[index];
    });
  }
}
