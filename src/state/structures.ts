/**
 * The 9 clickable structures of v1 (spec §7.1), in the order the spec lists them.
 * The ids are the keys of `models/mapping.json`; `tests/store.test.ts` checks that both match.
 */
export const STRUCTURE_IDS = [
  'frontal-lobe',
  'parietal-lobe',
  'temporal-lobe',
  'occipital-lobe',
  'cerebellum',
  'brainstem',
  'thalamus',
  'hippocampus',
  'amygdala',
] as const;

export type StructureId = (typeof STRUCTURE_IDS)[number];

/**
 * English display names (spec §7.1), used for hover labels. The content files of Phase 3
 * will also carry names; when they exist, these should come from there instead.
 */
export const STRUCTURE_NAMES: Record<StructureId, string> = {
  'frontal-lobe': 'Frontal lobe',
  'parietal-lobe': 'Parietal lobe',
  'temporal-lobe': 'Temporal lobe',
  'occipital-lobe': 'Occipital lobe',
  cerebellum: 'Cerebellum',
  brainstem: 'Brainstem',
  thalamus: 'Thalamus',
  hippocampus: 'Hippocampus',
  amygdala: 'Amygdala',
};

export function isStructureId(value: unknown): value is StructureId {
  return typeof value === 'string' && (STRUCTURE_IDS as readonly string[]).includes(value);
}
