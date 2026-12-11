import { LAYER_STEPS } from '../scene/layers.ts';
import { useAppStore } from '../state/store.ts';

/**
 * Fades or hides the outer brain (spec §6.4), so the thalamus, hippocampus and amygdala
 * inside can be seen, hovered and clicked. The cerebellum and brainstem stay solid.
 */
export function LayerControl() {
  const cortexOpacity = useAppStore((s) => s.cortexOpacity);
  const setCortexOpacity = useAppStore((s) => s.setCortexOpacity);

  return (
    <div className="layer-control" role="group" aria-label="Outer brain">
      <span className="layer-control-label" aria-hidden="true">
        Outer brain
      </span>
      {LAYER_STEPS.map(({ label, opacity }) => (
        <button
          key={label}
          type="button"
          aria-pressed={cortexOpacity === opacity}
          onClick={() => setCortexOpacity(opacity)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
