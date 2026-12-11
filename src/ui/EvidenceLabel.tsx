import { EVIDENCE_TEXT } from '../content/evidence.ts';
import type { Evidence } from '../content/schema.ts';

/**
 * Shows how strong the evidence for a claim is: a colored dot followed by the label text.
 * The color is only a visual aid (spec §7.2): the text says the same thing, so the label
 * reads the same in black and white, for color-blind visitors and for screen readers.
 * Hovering shows what the level means.
 */
export function EvidenceLabel({ level }: { level: Evidence }) {
  const { label, meaning } = EVIDENCE_TEXT[level];

  return (
    <span className="evidence-label" data-evidence={level} title={meaning}>
      <span className="evidence-marker" aria-hidden="true" />
      {label}
    </span>
  );
}
