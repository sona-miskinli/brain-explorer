import type { Object3D } from 'three';
import mapping from '../../models/mapping.json';
import { isStructureId, type StructureId } from '../state/structures.ts';

/** Mesh name → the structure it belongs to, built from `models/mapping.json`. */
const structureByMeshName = new Map<string, StructureId>();
for (const [id, meshNames] of Object.entries(mapping as Record<string, string[]>)) {
  if (!isStructureId(id)) throw new Error(`models/mapping.json: unknown structure "${id}"`);
  for (const name of meshNames) structureByMeshName.set(name, id);
}

/**
 * Which structure a 3D object belongs to, or `null` for meshes left unmapped on purpose
 * (see `models/mapping.md`). If the object itself has no mapped name we look at its parents:
 * three.js splits a glTF mesh with several parts into child meshes under a group that
 * carries the original name.
 */
export function findStructure(object: Object3D | null): StructureId | null {
  for (let current = object; current; current = current.parent) {
    const id = structureByMeshName.get(current.name);
    if (id) return id;
  }
  return null;
}
