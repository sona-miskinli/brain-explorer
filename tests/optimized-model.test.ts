/// <reference types="node" />
import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import mapping from '../models/mapping.json';
import meshList from '../models/mesh-list.md?raw';

const modelPath = 'public/models/brain.glb';

/**
 * Reads the JSON part of a .glb file. A .glb starts with a 12-byte header,
 * then an 8-byte chunk header (length, type "JSON"), then the JSON text.
 * The geometry itself (the binary chunk) is not needed here.
 */
function readGlbJson(path: string) {
  const bytes = readFileSync(path);
  if (bytes.toString('ascii', 0, 4) !== 'glTF') throw new Error(`${path} is not a .glb file`);
  const length = bytes.readUInt32LE(12);
  if (bytes.toString('ascii', 16, 20) !== 'JSON')
    throw new Error(`${path}: first chunk is not JSON`);
  return JSON.parse(bytes.toString('utf8', 20, 20 + length)) as {
    nodes: { name?: string; mesh?: number }[];
    extensionsRequired?: string[];
  };
}

const gltf = readGlbJson(modelPath);
const meshNodes = new Set(gltf.nodes.filter((n) => n.mesh !== undefined).map((n) => n.name));
const originalMeshes = [...meshList.matchAll(/^\| \d+ \| `([^`]+)`/gm)].map((m) => m[1]);

describe('public/models/brain.glb (made by npm run model:optimize)', () => {
  it('is under 10 MB (plan §3.4)', () => {
    expect(statSync(modelPath).size).toBeLessThan(10 * 1024 * 1024);
  });

  it('is Meshopt-compressed, so the site must load it with the Meshopt decoder', () => {
    expect(gltf.extensionsRequired).toContain('EXT_meshopt_compression');
  });

  it('keeps every mesh of the original model, by name', () => {
    expect(originalMeshes.filter((m) => !meshNodes.has(m))).toEqual([]);
    expect(meshNodes.size).toBe(originalMeshes.length);
  });

  it('contains every mesh named in models/mapping.json', () => {
    const mapped = Object.values(mapping as Record<string, string[]>).flat();
    expect(mapped.filter((m) => !meshNodes.has(m))).toEqual([]);
  });
});
