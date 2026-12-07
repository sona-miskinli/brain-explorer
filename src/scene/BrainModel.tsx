import { Center, useGLTF } from '@react-three/drei';
import { useMemo } from 'react';
import { Mesh, MeshStandardMaterial } from 'three';

/** Where the optimized model is served from. BASE_URL is "/" locally and "/cerebrum-homo/" on GitHub Pages. */
export const BRAIN_MODEL_URL = `${import.meta.env.BASE_URL}models/brain.glb`;

/**
 * The brain model. The file is Meshopt-compressed, so useGLTF needs its Meshopt decoder
 * (on by default, bundled with the app). Draco is off: the file doesn't use it, and turning
 * it off stops the loader from ever fetching the Draco decoder from a CDN.
 */
export function BrainModel() {
  const { scene } = useGLTF(BRAIN_MODEL_URL, false);

  // One neutral material for every mesh for now. Highlighting per structure comes in T2.2.
  useMemo(() => {
    const material = new MeshStandardMaterial({ color: '#d9b8ad', roughness: 0.7 });
    scene.traverse((object) => {
      if (object instanceof Mesh) object.material = material;
    });
  }, [scene]);

  // The model sits where the brain is in the Visible Human body (about 0.82 m above the
  // origin). <Center> moves it so the middle of the brain is at the origin, where the camera looks.
  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

// Start downloading the model as soon as this file is imported, before the canvas is ready.
useGLTF.preload(BRAIN_MODEL_URL, false);
