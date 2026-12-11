import type { Evidence } from './schema.ts';

/** Text and meaning of each evidence level, word for word from spec §7.2. */
export const EVIDENCE_TEXT: Record<Evidence, { label: string; meaning: string }> = {
  established: {
    label: 'Well established',
    meaning: 'Consistent findings across many studies and methods; textbook consensus',
  },
  debated: {
    label: 'Supported, still debated',
    meaning: 'Good evidence, but details or interpretation are actively debated',
  },
  weak: {
    label: 'Early or weak evidence',
    meaning: 'Few studies, small samples, or mostly indirect evidence',
  },
  myth: {
    label: 'Myth',
    meaning: 'Contradicted by the evidence',
  },
};
