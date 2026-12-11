import { Box3, MathUtils, Mesh, Sphere, Vector3, type Object3D } from 'three';
import type { StructureId } from '../state/structures.ts';
import { findStructure } from './meshMapping.ts';

/** Where the camera should look, and from which side, to show one structure. */
export interface Focus {
  /** The middle of the whole structure (both hemispheres). The camera looks at this point. */
  target: Vector3;
  /** Radius of a ball around `target` that holds the whole structure, so the camera can fit it in view. */
  radius: number;
  /** Unit vector pointing from `target` toward where the camera should be. */
  direction: Vector3;
}

/**
 * Works out how to show a structure (plan §5.2: "the camera smoothly fits the selected structure").
 *
 * Every structure has a left and a right half. The camera looks at the middle of both, from
 * the outside of the half that is on the camera's side: along the line from the brain's
 * center through that half. So a lobe is seen from outside, facing the camera, and the
 * camera never swings over to the far hemisphere. The camera never looks from steeper than
 * 60° above or below (see MAX_ELEVATION). Deep structures get the same rules; the cortex
 * hides them until it is faded (T2.4).
 *
 * `brainCenter` is the origin by default, because <Center> in BrainModel puts the middle of
 * the brain there. Returns `null` if the scene has no meshes of that structure.
 */
export function structureFocus(
  scene: Object3D,
  id: StructureId,
  cameraPosition: Vector3,
  brainCenter = new Vector3(),
): Focus | null {
  scene.updateWorldMatrix(true, true);
  const whole = new Box3();
  const left = new Box3();
  const right = new Box3();
  const meshBox = new Box3();
  const meshCenter = new Vector3();

  scene.traverse((object) => {
    if (!(object instanceof Mesh) || findStructure(object) !== id) return;
    meshBox.setFromObject(object);
    whole.union(meshBox);
    // +x is the brain's right (see BrainViewer).
    meshBox.getCenter(meshCenter);
    (meshCenter.x < brainCenter.x ? left : right).union(meshBox);
  });
  if (whole.isEmpty()) return null;

  const { center: target, radius } = whole.getBoundingSphere(new Sphere());

  const cameraOnLeft = cameraPosition.x < brainCenter.x;
  const near = cameraOnLeft ? left : right;
  const half = near.isEmpty() ? (cameraOnLeft ? right : left) : near;
  const direction = half.getCenter(new Vector3()).sub(brainCenter);
  return {
    target,
    radius,
    direction: limitElevation(direction, cameraPosition.clone().sub(target)),
  };
}

/**
 * The steepest angle the camera may look from, above or below. The brainstem's half lies
 * almost straight below the brain's center; seen from there, the camera would look along
 * its length and see only its end. Capped, it is seen from the side and below instead.
 */
const MAX_ELEVATION = MathUtils.degToRad(60);

/**
 * Tilts `direction` toward the horizontal if it points up or down more steeply than
 * MAX_ELEVATION, and makes it one unit long. `fallback` gives the horizontal heading when
 * `direction` points straight up or down (or is zero) and so has none of its own.
 */
function limitElevation(direction: Vector3, fallback: Vector3): Vector3 {
  const heading = new Vector3(direction.x, 0, direction.z);
  if (heading.lengthSq() < 1e-8) heading.set(fallback.x, 0, fallback.z);
  if (heading.lengthSq() < 1e-8) heading.set(0, 0, 1);
  heading.normalize();
  const elevation = MathUtils.clamp(
    Math.atan2(direction.y, Math.hypot(direction.x, direction.z)),
    -MAX_ELEVATION,
    MAX_ELEVATION,
  );
  return heading.multiplyScalar(Math.cos(elevation)).setY(Math.sin(elevation));
}
