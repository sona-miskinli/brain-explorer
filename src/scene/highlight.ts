import type { MeshStandardMaterial } from 'three';
import type { StructureId } from '../state/structures.ts';

/**
 * Hovered and selected structures glow in this color: added light (the material's "emissive"
 * color), so they look brighter, not repainted. The selected one glows more, so it still
 * stands out while another structure is hovered.
 */
export const HIGHLIGHT_GLOW = '#ff9f80';
export const HOVER_INTENSITY = 0.45;
export const SELECTED_INTENSITY = 0.8;

/**
 * Lights up the hovered and the selected structure and turns the others back to normal.
 * `materials` has one material per structure (see BrainModel). three.js materials are
 * changed in place; the next frame draws them with the new glow.
 */
export function highlight(
  materials: Map<StructureId, MeshStandardMaterial>,
  hoveredId: StructureId | null,
  selectedId: StructureId | null,
) {
  for (const [id, material] of materials) {
    const intensity =
      id === selectedId ? SELECTED_INTENSITY : id === hoveredId ? HOVER_INTENSITY : 0;
    material.emissive.set(intensity > 0 ? HIGHLIGHT_GLOW : '#000000');
    material.emissiveIntensity = intensity > 0 ? intensity : 1;
  }
}
