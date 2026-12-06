import { describe, expect, it } from 'vitest';
import mapping from '../models/mapping.json';
import meshList from '../models/mesh-list.md?raw';

/** The 9 v1 structures (spec §7.1). */
const structureIds = [
  'frontal-lobe',
  'parietal-lobe',
  'temporal-lobe',
  'occipital-lobe',
  'cerebellum',
  'brainstem',
  'thalamus',
  'hippocampus',
  'amygdala',
];

/** Every mesh name in the model, read from the generated mesh list. */
const modelMeshes = new Set([...meshList.matchAll(/^\| \d+ \| `([^`]+)`/gm)].map((m) => m[1]));
const entries = Object.entries(mapping as Record<string, string[]>);

describe('models/mapping.json', () => {
  it('reads the mesh list', () => {
    expect(modelMeshes.size).toBe(283);
  });

  it('maps exactly the 9 v1 structures', () => {
    expect(Object.keys(mapping).sort()).toEqual([...structureIds].sort());
  });

  it.each(entries)('%s only uses meshes that exist in the model', (_id, meshes) => {
    expect(meshes.length).toBeGreaterThan(0);
    expect(meshes.filter((m) => !modelMeshes.has(m))).toEqual([]);
  });

  it.each(entries)('%s uses the same meshes on the left and right side', (_id, meshes) => {
    const left = meshes.filter((m) => m.endsWith('_L')).map((m) => m.slice(0, -2));
    const right = meshes.filter((m) => m.endsWith('_R')).map((m) => m.slice(0, -2));
    expect(left.length + right.length).toBe(meshes.length);
    expect(right.sort()).toEqual(left.sort());
  });

  it('never puts one mesh in two structures', () => {
    const all = entries.flatMap(([, meshes]) => meshes);
    expect(all.filter((m, i) => all.indexOf(m) !== i)).toEqual([]);
  });

  it('leaves out the three cortex meshes that are not where their names say', () => {
    const all = entries.flatMap(([, meshes]) => meshes).join(' ');
    for (const name of ['frontal_pole', 'frontomarginal_gyrus', 'perirhinal_gyrus']) {
      expect(all).not.toContain(name);
    }
  });
});
