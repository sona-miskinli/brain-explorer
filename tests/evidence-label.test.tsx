import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EVIDENCE_TEXT } from '../src/content/evidence.ts';
import { EVIDENCE_LEVELS } from '../src/content/schema.ts';
import { EvidenceLabel } from '../src/ui/EvidenceLabel.tsx';

describe('EvidenceLabel', () => {
  it('has a text for every evidence level, and the four texts differ', () => {
    const labels = EVIDENCE_LEVELS.map((level) => EVIDENCE_TEXT[level].label);
    expect(labels).toEqual([
      'Well established',
      'Supported, still debated',
      'Early or weak evidence',
      'Myth',
    ]);
  });

  it.each(EVIDENCE_LEVELS)('shows the text of "%s", not only a color', (level) => {
    const html = renderToString(<EvidenceLabel level={level} />);
    // Strip the markup: what remains is what a screen reader or a black-and-white print shows.
    const text = html.replace(/<[^>]*>/g, '');
    expect(text).toBe(EVIDENCE_TEXT[level].label);
    expect(html).toContain(`data-evidence="${level}"`);
  });

  it('hides the colored dot from screen readers', () => {
    const html = renderToString(<EvidenceLabel level="myth" />);
    expect(html).toMatch(/class="evidence-marker" aria-hidden="true"/);
  });
});
