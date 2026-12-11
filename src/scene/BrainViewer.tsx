import { CameraControls, useProgress } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState, type RefObject } from 'react';
import { BrainModel } from './BrainModel.tsx';
import { HoverLabel } from './HoverLabel.tsx';

/**
 * Where the camera starts: in front of the brain, a little to its left and above.
 * Units are meters (the brain is about 0.17 m long). +x = the brain's right, +y = up, +z = front.
 */
const START_POSITION = [-0.19, 0.08, 0.24] as const;
const START_TARGET = [0, 0, 0] as const;

/** Auto-rotate speed in radians per second: one full turn takes about 40 seconds. */
const AUTO_ROTATE_SPEED = 0.15;

/** Turns the camera slowly around the brain, as long as `enabled` is true. */
function AutoRotate({
  controls,
  enabled,
}: {
  controls: RefObject<CameraControls | null>;
  enabled: boolean;
}) {
  useFrame((_, delta) => {
    if (enabled) controls.current?.rotate(AUTO_ROTATE_SPEED * delta, 0, false);
  });
  return null;
}

/**
 * Hover is normally checked when the mouse moves. But the brain can also move under a still
 * mouse (auto-rotate, or the camera gliding to a stop after a drag), so we check again every
 * time the camera moves. Only while the mouse is over the viewer: R3F would otherwise reuse
 * the mouse's last position inside it and show a label for a mouse that has left.
 */
function HoverFollowsCamera({
  controls,
  pointerInside,
}: {
  controls: RefObject<CameraControls | null>;
  pointerInside: RefObject<boolean>;
}) {
  const events = useThree((state) => state.events);
  useEffect(() => {
    const cameraControls = controls.current;
    if (!cameraControls) return;
    const recheck = () => {
      if (pointerInside.current) events.update?.();
    };
    cameraControls.addEventListener('update', recheck);
    return () => cameraControls.removeEventListener('update', recheck);
  }, [controls, pointerInside, events]);
  return null;
}

/** "Loading the brain… 42 %" while the model downloads. Disappears when loading is done. */
function LoadingMessage() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <p className="viewer-message" role="status">
      Loading the brain… {Math.round(progress)} %
    </p>
  );
}

/**
 * How far one touchpad pinch step moves the camera, in meters per unit of wheel delta.
 * A pinch sends many tiny steps, so the normal scroll zoom made it barely move.
 */
const PINCH_ZOOM_SPEED = 0.004;

/** Users who asked their system for less motion don't get the auto-rotation. */
function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The 3D view of the brain: rotate (drag), zoom (scroll / pinch), pan (right-drag), reset. */
export function BrainViewer() {
  const controls = useRef<CameraControls>(null);
  const viewer = useRef<HTMLDivElement>(null);
  // Whether the mouse is over the 3D canvas (not over a button on top of it).
  const pointerInside = useRef(false);
  const [autoRotate, setAutoRotate] = useState(() => !prefersReducedMotion());

  // A touchpad pinch reaches the page as wheel events with ctrlKey set. We catch those
  // before the camera controls see them and zoom by a bigger step. Two-finger sliding and
  // a mouse wheel are left to the camera controls as before. preventDefault stops the
  // browser from zooming the whole page instead.
  useEffect(() => {
    const element = viewer.current;
    if (!element) return;
    function onWheel(event: WheelEvent) {
      if (!event.ctrlKey) return;
      event.preventDefault();
      event.stopPropagation();
      setAutoRotate(false);
      controls.current?.dolly(-event.deltaY * PINCH_ZOOM_SPEED, true);
    }
    element.addEventListener('wheel', onWheel, { capture: true, passive: false });
    return () => element.removeEventListener('wheel', onWheel, { capture: true });
  }, []);

  function resetView() {
    setAutoRotate(false);
    controls.current?.setLookAt(...START_POSITION, ...START_TARGET, true);
  }

  return (
    <div className="viewer" ref={viewer}>
      <Canvas
        camera={{ position: [...START_POSITION], fov: 40, near: 0.01, far: 10 }}
        aria-label="Interactive 3D model of the human brain"
        onPointerEnter={() => (pointerInside.current = true)}
        onPointerLeave={() => (pointerInside.current = false)}
      >
        <hemisphereLight args={['#ffffff', '#555566', 1.2]} />
        <directionalLight position={[1, 2, 2]} intensity={1.6} />
        <directionalLight position={[-2, -1, -1]} intensity={0.5} />
        <Suspense fallback={null}>
          <BrainModel />
        </Suspense>
        <CameraControls
          ref={controls}
          minDistance={0.12}
          maxDistance={1}
          // The first drag, scroll or pinch stops the auto-rotation for good.
          onStart={() => setAutoRotate(false)}
        />
        <AutoRotate controls={controls} enabled={autoRotate} />
        <HoverFollowsCamera controls={controls} pointerInside={pointerInside} />
      </Canvas>
      <LoadingMessage />
      <HoverLabel container={viewer} />
      <div className="viewer-controls">
        <button type="button" onClick={resetView}>
          Reset view
        </button>
      </div>
    </div>
  );
}
