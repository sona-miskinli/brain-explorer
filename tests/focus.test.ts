import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import mapping from '../models/mapping.json';
import { HIGHLIGHT_GLOW, highlight } from '../src/scene/highlight.ts';
import { structureFocus } from '../src/scene/focus.ts';
import { STRUCTURE_IDS, type StructureId } from '../src/state/structures.ts';

const mapped = mapping as Record<string, string[]>;

/** A 2 cm cube with the name of a real model mesh, placed at (x, y, z). */
function cube(name: string, x: number, y: number, z: number) {
  const mesh = new Mesh(new BoxGeometry(0.02, 0.02, 0.02));
  mesh.name = name;
  mesh.position.set(x, y, z);
  return mesh;
}

/**
 * A tiny stand-in brain: the frontal lobe as one cube on each side, in front and a bit up,
 * and a hippocampus cube far away that must not count.
 */
function testScene() {
  const [frontLeft, frontRight] = mapped['frontal-lobe'];
  const scene = new Group();
  scene.add(
    cube(frontLeft, -0.04, 0.02, 0.06),
    cube(frontRight, 0.04, 0.02, 0.06),
    cube(mapped.hippocampus[0], 0, -1, 0),
  );
  return scene;
}

const cameraOnLeft = new Vector3(-0.2, 0, 0.2);
const cameraOnRight = new Vector3(0.2, 0, 0.2);

describe('structureFocus (where the camera goes when a structure is selected)', () => {
  it('looks at the middle of both halves of the structure', () => {
    const focus = structureFocus(testScene(), 'frontal-lobe', cameraOnLeft);
    expect(focus).not.toBeNull();
    expect(focus!.target.x).toBeCloseTo(0);
    expect(focus!.target.y).toBeCloseTo(0.02);
    expect(focus!.target.z).toBeCloseTo(0.06);
    // Both cubes (8 cm apart plus their own 2 cm) fit inside the radius.
    expect(focus!.radius).toBeGreaterThan(0.05);
    expect(focus!.radius).toBeLessThan(0.1);
  });

  it('looks from outside the half on the camera side', () => {
    const left = structureFocus(testScene(), 'frontal-lobe', cameraOnLeft)!;
    const expectedLeft = new Vector3(-0.04, 0.02, 0.06).normalize();
    expect(left.direction.distanceTo(expectedLeft)).toBeCloseTo(0);

    const right = structureFocus(testScene(), 'frontal-lobe', cameraOnRight)!;
    const expectedRight = new Vector3(0.04, 0.02, 0.06).normalize();
    expect(right.direction.distanceTo(expectedRight)).toBeCloseTo(0);
  });

  it('uses the other half if the camera side has none', () => {
    const scene = new Group();
    scene.add(cube(mapped['frontal-lobe'][0], -0.04, 0, 0.06));
    const focus = structureFocus(scene, 'frontal-lobe', cameraOnRight)!;
    expect(focus.direction.x).toBeLessThan(0);
  });

  it('never looks from steeper than 60° above or below', () => {
    // Like the brainstem: almost straight below the brain's center.
    const scene = new Group();
    scene.add(cube(mapped.brainstem[0], -0.005, -0.05, 0.001));
    const focus = structureFocus(scene, 'brainstem', cameraOnLeft)!;
    expect(focus.direction.length()).toBeCloseTo(1);
    expect(focus.direction.y).toBeCloseTo(-Math.sin(Math.PI / 3));
    expect(focus.direction.x).toBeLessThan(0);
  });

  it('finds nothing for a structure that is not in the scene', () => {
    expect(structureFocus(testScene(), 'amygdala', cameraOnLeft)).toBeNull();
  });
});

describe('highlight (glow of hovered and selected structures)', () => {
  function materials() {
    return new Map<StructureId, MeshStandardMaterial>(
      STRUCTURE_IDS.map((id) => [id, new MeshStandardMaterial()]),
    );
  }
  const glows = (material: MeshStandardMaterial) =>
    material.emissive.getHexString() === HIGHLIGHT_GLOW.slice(1);

  it('lights up the hovered and the selected structure, and nothing else', () => {
    const all = materials();
    highlight(all, 'amygdala', 'thalamus');
    for (const [id, material] of all) {
      expect(glows(material)).toBe(id === 'amygdala' || id === 'thalamus');
    }
  });

  it('makes the selected structure glow more than the hovered one', () => {
    const all = materials();
    highlight(all, 'amygdala', 'thalamus');
    expect(all.get('thalamus')!.emissiveIntensity).toBeGreaterThan(
      all.get('amygdala')!.emissiveIntensity,
    );
  });

  it('turns the glow off again', () => {
    const all = materials();
    highlight(all, 'amygdala', 'thalamus');
    highlight(all, null, null);
    for (const material of all.values()) expect(glows(material)).toBe(false);
  });
});
