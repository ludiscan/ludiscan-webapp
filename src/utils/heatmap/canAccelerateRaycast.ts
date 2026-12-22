import type { Mesh, Object3D, Side } from 'three';

/** マテリアルが複数でも、すきまなく全部の面に割り当てられていて、どれも同じ面（表・裏・両面）に当たるか */
function hasSameSideOnAllFaces({ geometry, material }: Mesh): boolean {
  if (!Array.isArray(material)) return true;

  const groups = [...geometry.groups].sort((a, b) => a.start - b.start);
  const sides = new Set<Side | undefined>(groups.map(({ materialIndex }) => material[materialIndex ?? -1]?.side));
  if (sides.size !== 1 || sides.has(undefined)) return false;

  let coveredTo = 0;
  for (const { start, count } of groups) {
    if (start !== coveredTo) return false;
    coveredTo += count;
  }
  return coveredTo === (geometry.index ?? geometry.attributes.position).count;
}

/**
 * 検索用の木（BVH）で当たり判定をしても、通常の判定と同じ結果になるメッシュか。
 * - 頂点が動くメッシュや複数描画のメッシュは、木と実際の形がずれる
 * - マテリアルが複数のメッシュは、木では全部の面を1つ目のマテリアルの面の向きで調べる。割り当てがないと例外になる
 */
export function canAccelerateRaycast(object: Object3D): object is Mesh {
  if (!(object as Partial<Mesh>).isMesh) return false;
  if ('isSkinnedMesh' in object || 'isInstancedMesh' in object || 'isBatchedMesh' in object) return false;
  const mesh = object as Mesh;
  return !mesh.geometry.morphAttributes.position && hasSameSideOnAllFaces(mesh);
}
