/**
 * Draws pictures of the brain model colored by structure, using
 * models/mapping.json, so a person can check the mapping by eye.
 *
 * Usage:
 *   npm run model:preview                                 (the original model)
 *   npm run model:preview -- <model.glb> <output folder>  (any other version)
 *
 * By default reads the original model and writes PNG files to
 * docs/research/mapping-preview/. Never changes the model.
 * The drawing is a simple software renderer (no browser, no GPU): every
 * triangle is projected flat onto the image and the nearest one wins.
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const modelPath = process.argv[2] ?? 'models/original/3d-vh-m-allen-brain.glb';
const outDir = process.argv[3] ?? 'docs/research/mapping-preview';
const mapping = JSON.parse(readFileSync('models/mapping.json', 'utf8')) as Record<string, string[]>;

type RGB = [number, number, number];

/** One color per structure. Keep in step with the legend in models/mapping.md. */
const colors: Record<string, RGB> = {
  'frontal-lobe': [66, 133, 244], // blue
  'parietal-lobe': [245, 140, 30], // orange
  'temporal-lobe': [60, 170, 70], // green
  'occipital-lobe': [220, 50, 50], // red
  cerebellum: [150, 90, 190], // purple
  brainstem: [140, 95, 60], // brown
  thalamus: [240, 205, 40], // yellow
  hippocampus: [40, 200, 210], // cyan
  amygdala: [255, 120, 190], // pink
};
const unmapped: RGB = [200, 200, 200]; // light gray: visible, not clickable
const leftOut: RGB = [90, 90, 90]; // dark gray: left out because the mesh is misplaced
const misplaced = /frontal_pole|frontomarginal_gyrus|perirhinal_gyrus/;
const background: RGB = [255, 255, 255];

const structureOf = new Map<string, string>();
for (const [id, meshes] of Object.entries(mapping)) for (const m of meshes) structureOf.set(m, id);

/** A view: which meshes to draw, and how a point (x, y, z in mm) lands on the image. */
interface View {
  file: string;
  include: (mesh: string) => boolean;
  /** Returns [right, up, depth]; smaller depth is nearer to the viewer. */
  project: (p: number[]) => [number, number, number];
}

// Model axes: +x = the body's right, +y = up, +z = front. Left-side meshes end in _L.
const leftSide = (m: string) => m.endsWith('_L');
const deep = ['cerebellum', 'brainstem', 'thalamus', 'hippocampus', 'amygdala'];
const views: View[] = [
  // Left hemisphere seen from the left: front of the brain on the left of the image.
  { file: 'lateral.png', include: leftSide, project: ([x, y, z]) => [-z, y, x] },
  // Left hemisphere seen from the middle (as if the right half were removed): front on the right.
  { file: 'medial.png', include: leftSide, project: ([x, y, z]) => [z, y, -x] },
  // Whole brain seen from above: front at the top, left hemisphere on the left.
  { file: 'superior.png', include: () => true, project: ([x, y, z]) => [x, z, -y] },
  // Whole brain seen from below: front at the top, left hemisphere on the RIGHT (as in atlases).
  { file: 'inferior.png', include: () => true, project: ([x, y, z]) => [-x, z, y] },
  // Only the five non-lobe structures, left side, seen from the left.
  {
    file: 'deep-lateral.png',
    include: (m) => leftSide(m) && deep.includes(structureOf.get(m) ?? ''),
    project: ([x, y, z]) => [-z, y, x],
  },
];

const pixelsPerMm = 4;
const margin = 12;

// The optimized model is Meshopt-compressed, so the reader needs the decoder.
await MeshoptDecoder.ready;
const doc = await new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
  .read(modelPath);

/** All triangles of the model in world space (mm), with their mesh name. */
interface Tri {
  mesh: string;
  a: number[];
  b: number[];
  c: number[];
}
const tris: Tri[] = [];
for (const node of doc.getRoot().listNodes()) {
  const mesh = node.getMesh();
  if (!mesh) continue;
  const m = node.getWorldMatrix();
  const toWorld = (v: number[]) =>
    [0, 1, 2].map((i) => (m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i]) * 1000);
  for (const prim of mesh.listPrimitives()) {
    const pos = prim.getAttribute('POSITION');
    if (!pos) continue;
    const idx = prim.getIndices();
    const count = idx ? idx.getCount() : pos.getCount();
    const at = (i: number) => toWorld(pos.getElement(idx ? idx.getScalar(i) : i, [0, 0, 0]));
    for (let i = 0; i + 2 < count; i += 3) {
      tris.push({ mesh: node.getName(), a: at(i), b: at(i + 1), c: at(i + 2) });
    }
  }
}

function colorOf(mesh: string): RGB {
  const id = structureOf.get(mesh);
  if (id) return colors[id];
  return misplaced.test(mesh) ? leftOut : unmapped;
}

function render(view: View): void {
  const projected = tris
    .filter((t) => view.include(t.mesh))
    .map((t) => ({ mesh: t.mesh, p: [t.a, t.b, t.c].map(view.project) }));

  // Fit the image around everything drawn.
  let [uMin, uMax, vMin, vMax] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const t of projected) {
    for (const [u, v] of t.p) {
      [uMin, uMax, vMin, vMax] = [
        Math.min(uMin, u),
        Math.max(uMax, u),
        Math.min(vMin, v),
        Math.max(vMax, v),
      ];
    }
  }
  const width = Math.ceil((uMax - uMin) * pixelsPerMm) + 2 * margin;
  const height = Math.ceil((vMax - vMin) * pixelsPerMm) + 2 * margin;
  const toPx = (q: number[]): [number, number, number] => [
    (q[0] - uMin) * pixelsPerMm + margin,
    (vMax - q[1]) * pixelsPerMm + margin,
    q[2],
  ];

  const depth = new Float64Array(width * height).fill(Infinity);
  const image = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) image.set(background, i * 3);

  for (const t of projected) {
    const [a, b, c] = t.p.map(toPx);
    // Flat shading: brighter when the triangle faces the viewer.
    const n = cross(sub(t.p[1], t.p[0]), sub(t.p[2], t.p[0]));
    const len = Math.hypot(...n) || 1;
    const light = 0.35 + 0.65 * Math.abs(n[2] / len);
    const rgb = colorOf(t.mesh).map((ch) => Math.round(ch * light));

    const area = edge(a, b, c);
    if (area === 0) continue;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
    const x1 = Math.min(width - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
    const y1 = Math.min(height - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const p = [x + 0.5, y + 0.5];
        const w0 = edge(b, c, p) / area;
        const w1 = edge(c, a, p) / area;
        const w2 = edge(a, b, p) / area;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
        const i = y * width + x;
        if (z >= depth[i]) continue;
        depth[i] = z;
        image.set(rgb, i * 3);
      }
    }
  }

  writeFileSync(`${outDir}/${view.file}`, encodePng(width, height, image));
  console.log(`Wrote ${outDir}/${view.file} (${width} × ${height})`);
}

function sub(p: number[], q: number[]): number[] {
  return [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
}
function cross(p: number[], q: number[]): number[] {
  return [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
}
/** Twice the signed area of triangle (a, b, p); its sign says which side of a→b p is on. */
function edge(a: number[], b: number[], p: number[]): number {
  return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
}

/** Minimal PNG writer: 8-bit RGB, no filtering. */
function encodePng(width: number, height: number, rgb: Uint8Array): Buffer {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 3 + 1)] = 0; // filter type "none" for this row
    raw.set(rgb.subarray(y * width * 3, (y + 1) * width * 3), y * (width * 3 + 1) + 1);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8); // bit depth 8, color type RGB
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(outDir, { recursive: true });
for (const view of views) render(view);
