import type { BufferGeometry, Mesh, Object3D } from 'three';

/** groups がすきまなく全部の面を覆っているか。groups がなければ、全部の面が対象になる */
function coversAllFaces({ attributes, groups, index }: BufferGeometry): boolean {
  if (groups.length === 0) return true;

  let coveredTo = 0;
  for (const { start, count } of [...groups].sort((a, b) => a.start - b.start)) {
    if (start > coveredTo) return false;
    coveredTo = Math.max(coveredTo, start + count);
  }
  return coveredTo >= (index ?? attributes.position).count;
}

/**
 * 検索用の木（BVH）で当たり判定をしても、通常の判定と同じ結果になるメッシュか。
 * - 頂点が動くメッシュや複数描画のメッシュは、木と実際の形がずれる
 * - 木には groups にある面だけが入る。通常の判定は、マテリアルが1つなら groups を見ずに全部の面を調べるので、すきまがあるとずれる
 */
export function canAccelerateRaycast(object: Object3D): object is Mesh {
  if (!(object as Partial<Mesh>).isMesh) return false;
  if ('isSkinnedMesh' in object || 'isInstancedMesh' in object || 'isBatchedMesh' in object) return false;
  const { geometry, material } = object as Mesh;
  return !geometry.morphAttributes.position && (Array.isArray(material) || coversAllFaces(geometry));
}
