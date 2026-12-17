import {
  BufferGeometry, Color, Float32BufferAttribute, IcosahedronGeometry,
  CatmullRomCurve3, Quaternion, Vector3,
} from 'three';

const TAU = Math.PI * 2;
const UP = new Vector3(0, 1, 0);
const sand = new Color('#f6e5cc');
const forestSoil = new Color('#686145');
const wetSoil = new Color('#665746');
const bark = new Color('#d6cbbc');
const moss = new Color('#a5bd53');
const white = new Color(0xffffff);
const leafColors = ['#405d2b', '#50752f', '#778c37', '#305b40', '#779946'].map((hue) => new Color(hue));

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const smooth = (edge: number, end: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - edge) / (end - edge)));
  return t * t * (3 - 2 * t);
};

export function riverCenter(z: number) {
  return -6.8 + 1.3 * Math.sin((z + 4) * 0.23) + 0.055 * z;
}

function riverWidth(z: number) {
  return 1.47 + 0.29 * Math.sin(z * 0.51 + 0.7) + 0.13 * Math.sin(z * 1.56)
    + 0.11 * Math.sin(z * 2.6 + 1.5 * Math.sin(z * 0.8));
}

function clearing(x: number, z: number) {
  return 1 - smooth(0.55, 1.24, Math.hypot((x - 0.9) / 5.8, (z - 2.5) / 6.8));
}

function terrainHeight(x: number, z: number) {
  const edge = Math.abs(x - riverCenter(z)) - riverWidth(z);
  const relief = Math.sin(x * 1.25 + z * 0.34) * 0.14 + Math.cos(z * 1.3 - x * 0.8) * 0.13;
  const mound = 0.48 * Math.exp(-((x - 0.35) ** 2 * 1.2 + (z - 2.15) ** 2 * 1.45))
    - 0.17 * Math.exp(-((x - 0.50) ** 2 + (z - 2.35) ** 2) * 8);
  const sandRelief = clearing(x, z) * (Math.sin(x * 8 + z * 5) + Math.sin(x * 3 - z * 12)) * 0.018;
  const bank = smooth(-0.35, 0.84, edge);
  const shoal = (1 - bank) * (0.08 + 0.065 * Math.sin(z * 2.1 + x) + 0.04 * Math.cos(x * 4 - z));
  return -0.80 + shoal + bank * (0.84 + relief * (1 - clearing(x, z) * 0.65) + mound + sandRelief)
    + 0.16 * Math.sin(z * 0.38 - x * 0.3) * bank;
}

class Surface {
  positions: number[] = [];
  colors: number[] = [];
  indices: number[] = [];
  uv: number[] = [];
  wind: number[] = [];
  normals: number[] = [];
  seams: [number, number][] = [];

  vertex(point: Vector3, color: Color) {
    const index = this.positions.length / 3;
    this.positions.push(point.x, point.y, point.z);
    this.colors.push(color.r, color.g, color.b);
    return index;
  }

  quad(a: number, b: number, c: number, d: number) {
    this.indices.push(a, b, c, a, c, d);
  }

  geometry() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    if (this.uv.length) geometry.setAttribute('uv', new Float32BufferAttribute(this.uv, 2));
    if (this.wind.length) geometry.setAttribute('leafWind', new Float32BufferAttribute(this.wind, 2));
    if (this.normals.length) geometry.setAttribute('normal', new Float32BufferAttribute(this.normals, 3));
    else {
      geometry.computeVertexNormals();
      const normals = geometry.getAttribute('normal');
      const joined = new Vector3();
      const other = new Vector3();
      for (const [first, last] of this.seams) {
        joined.fromBufferAttribute(normals, first).add(other.fromBufferAttribute(normals, last)).normalize();
        normals.setXYZ(first, joined.x, joined.y, joined.z);
        normals.setXYZ(last, joined.x, joined.y, joined.z);
      }
    }
    return geometry;
  }
}

type Contact = [x: number, z: number, radius: number];

function makeTerrain(random: () => number, contacts: Contact[]) {
  const terrain = new Surface();
  const columns = 216;
  const rows = 224;
  const color = new Color();
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const x = -26 + column * 52 / columns;
      const z = -36 + row * 54 / rows;
      const bank = Math.abs(x - riverCenter(z)) - riverWidth(z);
      const patches = Math.sin(x * 1.7 + Math.cos(z * 0.9) * 2) * Math.sin(z * 1.8 - x * 0.7);
      // Broken pools of light under the canopy, independent of the animated sun.
      const gap = Math.sin(3.6 * x + z + patches) * Math.cos(z * 4.1 - x * 1.8)
        + Math.sin(z * 6 + x * 4) * 0.38;
      const light = smooth(0.18, 1.15, gap) * (0.48 - clearing(x, z) * 0.25);
      color.copy(forestSoil)
        .lerp(sand, clearing(x, z) * (0.93 + patches * 0.07))
        .lerp(wetSoil, 1 - smooth(-0.2, 1.18 + 0.27 * patches, bank))
        .multiplyScalar(0.86 + random() * 0.12 + patches * 0.12 + light);
      const height = terrainHeight(x, z) + (random() - 0.5) * 0.025;
      const index = terrain.vertex(new Vector3(x, height, z), color);
      if (column > 0 && row > 0) terrain.quad(index - columns - 2, index - 1, index, index - columns - 1);
    }
  }

  // Bake soft contact shading only into nearby ground vertices. No extra render pass.
  for (const [x, z, radius] of contacts) {
    const first = Math.max(0, Math.floor((x - radius + 26) * columns / 52));
    const last = Math.min(columns, Math.ceil((x + radius + 26) * columns / 52));
    const top = Math.max(0, Math.floor((z - radius + 36) * rows / 54));
    const bottom = Math.min(rows, Math.ceil((z + radius + 36) * rows / 54));
    for (let row = top; row <= bottom; row++) {
      for (let column = first; column <= last; column++) {
        const i = (row * (columns + 1) + column) * 3;
        const d = Math.hypot(terrain.positions[i] - x, terrain.positions[i + 2] - z);
        const shade = 0.58 + 0.42 * smooth(0, radius, d);
        for (let c = 0; c < 3; c++) terrain.colors[i + c] *= shade;
      }
    }
  }
  const geometry = terrain.geometry();
  const uv = [];
  for (let i = 0; i < terrain.positions.length; i += 3) {
    uv.push(terrain.positions[i] * 0.57, terrain.positions[i + 2] * 0.57);
  }
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return geometry;
}

// Tapered, curved rings keep the trunks, branches and exposed roots volumetric.
function addWood(surface: Surface, points: Vector3[], radii: number[], shade: number, phase: number, tint = bark) {
  const distant = points[0].z < -12 || points[0].x < -15;
  const sides = radii[0] > 0.24 ? (distant ? 10 : 18) : (distant ? 6 : 9);
  const stride = sides + 1;
  const origin = surface.positions.length / 3;
  const tangent = new Vector3();
  const axis = new Vector3();
  const second = new Vector3();
  const point = new Vector3();
  const color = new Color();
  const reference = Math.abs(points[1].clone().sub(points[0]).normalize().y) > 0.75
    ? new Vector3(1, 0, 0) : UP;
  let distance = 0;
  const path = new CatmullRomCurve3(points);
  const segments = (points.length - 1) * (distant ? 1 : radii[0] > 0.24 ? 3 : 2);
  const previous = new Vector3();
  const center = new Vector3();
  for (let ring = 0; ring <= segments; ring++) {
    const t = ring / segments;
    path.getPoint(t, center);
    if (ring > 0) distance += center.distanceTo(previous);
    previous.copy(center);
    path.getTangent(t, tangent);
    if (ring === 0) axis.crossVectors(tangent, reference).normalize();
    else axis.addScaledVector(tangent, -axis.dot(tangent)).normalize();
    second.crossVectors(tangent, axis);
    const progress = t * (radii.length - 1);
    const segment = Math.min(radii.length - 2, Math.floor(progress));
    const taper = radii[segment] + (radii[segment + 1] - radii[segment]) * (progress - segment);
    for (let side = 0; side <= sides; side++) {
      const angle = (side % sides) * TAU / sides;
      const ridge = Math.sin(angle * 5 + phase + distance * 0.53) * 0.12
        + Math.sin(angle * 3 - distance * 0.71) * 0.09;
      const flute = radii[0] > 0.6 ? Math.cos(angle * 6 + phase) * 0.17 * (1 - smooth(0, 3, distance)) : 0;
      const radius = taper * (1 + ridge + flute);
      point.copy(center).addScaledVector(axis, Math.cos(angle) * radius).addScaledVector(second, Math.sin(angle) * radius);
      color.copy(tint)
        .lerp(moss, tint === bark ? (0.64 + 0.34 * Math.sin(angle * 3 + distance * 3 + phase)) * (1 - smooth(0.1, 1.9, point.y)) : 0)
        .multiplyScalar(shade * (0.90 + ridge));
      if (tint === bark && point.y < 1.5) {
        color.g *= 1 + (1 - smooth(0.2, 1.5, point.y)) * (0.65 + 0.42 * Math.sin(phase + angle * 4));
      }
      const index = surface.vertex(point, color);
      surface.uv.push(side / sides * (radii[0] > 0.7 ? 2 : 1) + phase,
        distance / Math.min(2.4, Math.max(0.55, TAU * radii[0])) + phase);
      if (ring > 0 && side > 0) {
        surface.quad(index - stride - 1, index - stride, index, index - 1);
      }
      if (side === sides) surface.seams.push([origin + ring * stride, index]);
    }
  }
}

// Each leaf has a raised midrib and swept edges, with individual color bands.
function addLeaf(surface: Surface, origin: Vector3, direction: number, length: number, width: number, lift: number,
  color: Color, sections = 4, phase = origin.x * 0.43 + origin.z * 0.57, tile = Math.abs(Math.floor(phase * 5)) % 3) {
  const forward = new Vector3(Math.cos(direction), 0, Math.sin(direction));
  const across = new Vector3(-forward.z, 0, forward.x);
  const first = surface.positions.length / 3;
  const shape = new Color();
  const point = new Vector3();
  for (let row = 0; row <= sections; row++) {
    const t = row / sections;
    const profile = tile < 0 ? Math.max(0.012, Math.sin(Math.PI * t) ** 0.92) * (1 - t * 0.42) : 1;
    const spread = width * profile;
    const rise = Math.sin(t * 2.5) * lift - t * t * length * 0.27;
    for (let side = -1; side <= 1; side++) {
      point.copy(origin).addScaledVector(forward, length * t).addScaledVector(across, side * spread);
      point.addScaledVector(across, Math.sin(t * 2.8) * t * width * 0.34);
      point.y += rise - Math.abs(side) * spread * 0.22 + side * spread * Math.sin(t * 3.1 + phase) * 0.37;
      shape.copy(color);
      if (tile >= 0) shape.lerp(white, 0.82);
      shape.multiplyScalar(0.92 + (1 - t) * 0.08 + side * 0.04);
      surface.vertex(point, shape);
      if (tile >= 0) {
        // Each tile is inset eight texels. The image tips point toward higher V.
        const inset = 8 / 1024;
        const span = 0.5 - inset * 2;
        surface.uv.push(tile % 2 * 0.5 + inset + (side + 1) * 0.5 * span,
          (1 - Math.floor(tile / 2)) * 0.5 + inset + t * span);
        surface.wind.push(t * t * Math.min(1.3, length), phase);
      }
    }
    if (row > 0) {
      const now = first + row * 3;
      surface.quad(now - 3, now, now + 1, now - 2);
      surface.quad(now - 2, now + 1, now + 2, now - 1);
    }
  }
}

const treeAnchors = [
  [8.25, 4.6, 10.8], [-8.8, 5.3, 10.5], [6.3, -4.5, 10.4], [-3.8, -5.4, 9.7],
  [-10.9, -2.7, 10.3], [1.8, -8.4, 11.3], [9.8, -10.1, 13.3], [-7.8, -10.8, 11.7],
  [-12.8, -11.1, 11.9], [4.5, -14, 12.3], [-0.3, -13.4, 10.7], [-4.0, -15, 12.3],
  [-13.3, 2.0, 9.4], [-16.9, -3.2, 10.6], [-20.5, -6.0, 11.7], [-16.2, -7.7, 8.2],
  [-19.5, -11.0, 12.4], [-23.7, -10.1, 12.0], [-22.1, -16.2, 13.3],
];

function addTree(wood: Surface, crown: Surface, x: number, z: number, height: number, index: number, random: () => number) {
  const form = index % 3;
  const branchBase = [3, 5, 3][form];
  const crownWidth = [1.23, 0.72, 1.04][form];
  const crownRise = [0.73, 0.92, 1.42][form];
  const ground = terrainHeight(x, z);
  const base = new Vector3(x, ground - 0.18, z);
  const leanX = (random() - 0.5) * 3.1 + (form === 2 ? 1.6 : 0);
  const leanZ = (random() - 0.5) * 2.9;
  const radius = height * (0.036 + random() * 0.016) * ([1.48, 1.22, 1.06, 1.52, 1.26][index] ?? 1);
  const shade = 0.74 + random() * 0.58;
  const path = [base];
  for (let ring = 1; ring <= 8; ring++) {
    const t = ring / 8;
    path.push(new Vector3(x + leanX * t + Math.sin(t * 5) * Math.cos(index) * t,
      ground + height * t, z + leanZ * t + Math.sin(t * 6 + index) * 0.65 * t));
  }
  addWood(wood, path, [1.92, 0.99, 0.88, 0.79, 0.69, 0.56, 0.43, 0.28, 0.04].map((value) => value * radius), shade, index);
  if (index === 1 || index === 3 || index === 6) {
    const side = index === 1 ? -1 : 1;
    addWood(wood, [path[1], path[2].clone().add(new Vector3(side * 0.88, 0, 0.2)),
      path[4].clone().add(new Vector3(side * 1.48, 0, -0.5)),
      path[6].clone().add(new Vector3(side * 2.7, 0, 0.6))],
    [radius * 0.78, radius * 0.56, radius * 0.38, 0.025], shade, index + 0.7);
  }
  for (let root = 0; root < 5; root++) {
    const angle = root * TAU / 5 + random() * 0.83;
    const distance = radius * (2.8 + random() * 3.6);
    const midX = x + Math.cos(angle) * distance * 0.55;
    const midZ = z + Math.sin(angle) * distance * 0.55;
    const endX = x + Math.cos(angle + 0.15) * distance;
    const endZ = z + Math.sin(angle + 0.15) * distance;
    const flare = index < 6 && root % 2 === 0;
    const shoulder = path[1].clone().lerp(base, 0.42);
    shoulder.x += (midX - x) * 0.48;
    shoulder.z += (midZ - z) * 0.48;
    addWood(wood, [flare ? path[1].clone().lerp(path[2], 0.32) : new Vector3(x, ground + radius * 1.75, z),
      ...(flare ? [shoulder] : []),
      new Vector3(midX, terrainHeight(midX, midZ) + radius * 0.34, midZ),
      new Vector3(endX, terrainHeight(endX, endZ) - 0.04, endZ)],
    flare ? [radius * 0.62, radius * 0.66, radius * 0.38, 0.018] :
      [radius * 0.49, radius * 0.32, 0.012], shade * 0.9, angle);
  }

  const distant = z < -12 || x < -15;
  for (let branch = 0; branch < 6; branch++) {
    const start = path[branchBase + (branch % (8 - branchBase))];
    const angle = branch * 2.4 + index + random() * 0.7;
    const reach = height * (0.13 + random() * 0.16) * crownWidth;
    const rise = height * (0.06 + random() * 0.13) * crownRise;
    const mid = start.clone().add(new Vector3(Math.cos(angle) * reach * 0.58, rise * 0.28, Math.sin(angle) * reach * 0.58));
    const tip = start.clone().add(new Vector3(Math.cos(angle + 0.3) * reach, rise, Math.sin(angle + 0.3) * reach));
    addWood(wood, [start, mid, tip], [radius * 0.52, radius * 0.28, 0.014], shade, angle);

    // Broad overlapping fans leave openings for light between the crowns.
    for (let spray = 0; spray < 7; spray++) {
      const center = mid.clone().lerp(tip, 0.23 + random() * 1.1);
      center.x += (random() - 0.5) * reach;
      center.y += (random() - 0.48) * 1.1;
      center.z += (random() - 0.5) * reach;
      const hue = leafColors[Math.floor(random() * leafColors.length)].clone().multiplyScalar(0.76 + random() * 0.44);
      for (let leaf = 0; leaf < 6; leaf++) {
        const length = height * (0.056 + random() * 0.069);
        const heading = angle + leaf * TAU / 6 + random() * 0.43;
        if (distant && spray % 2 !== 0) continue;
        const width = length * (0.19 + ((index + branch) % 4) * 0.045);
        addLeaf(crown, center, heading, length, width * 1.42, length * 0.26, hue,
          distant ? 2 : 4, index * 1.8 + branch * 0.68 + spray * 0.17, (form + spray) % 3);
      }
    }
  }
}

function addPlant(surface: Surface, x: number, z: number, size: number, hue: Color, random: () => number, fern = false) {
  const base = new Vector3(x, terrainHeight(x, z) + 0.015, z);
  const start = random() * TAU;
  for (let leaf = 0; leaf < 9; leaf++) {
    const length = size * (0.48 + random() * 0.66);
    const heading = start + leaf * 2.4;
    const lift = size * (0.29 + random() * 0.52);
    const shade = hue.clone().multiplyScalar(0.71 + random() * 0.52);
    const narrow = !fern && size < 1.5 && Math.sin(x * 5 + z * 2) > 0.34;
    addLeaf(surface, base, heading, length, length * (fern ? 0.055 : (narrow ? 0.13 : 0.28) + random() * 0.10),
      lift * (narrow ? 1.38 : 1), shade, z < -10 ? 4 : 8, start + leaf * 0.15, fern || narrow ? 1 : leaf % 3);
    if (!fern) continue;
    for (let pair = 2; pair <= 7; pair++) {
      const t = pair / 8;
      const leaflet = base.clone().add(new Vector3(Math.cos(heading) * length * t,
        Math.sin(t * 2.5) * lift - t * t * length * 0.27, Math.sin(heading) * length * t));
      const span = length * (0.32 - t * 0.29);
      for (const side of [-1, 1]) {
        addLeaf(surface, leaflet, heading + side * 1.05, span, span * 0.34, span * 0.09, shade, 3, start, 1);
      }
    }
  }
}

function addStone(surface: Surface, shape: BufferGeometry, x: number, z: number, size: number,
  random: () => number, height = terrainHeight(x, z) + size * 0.05, aspect = 0.64) {
  const start = surface.positions.length / 3;
  const rotation = new Quaternion().setFromAxisAngle(UP, random() * TAU);
  const positions = shape.getAttribute('position');
  const point = new Vector3();
  const normal = new Vector3();
  const gray = new Color('#c8beb0');
  const color = new Color();
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i);
    const mossCover = smooth(0.12, 0.77, point.y + Math.sin(point.x * 13 + point.z * 9) * 0.44);
    color.copy(gray).lerp(moss, mossCover * 0.87).multiplyScalar(0.76 + Math.sin(point.x * 9 + point.y * 11) * 0.19);
    normal.set(point.x, point.y / aspect, point.z / 0.83).applyQuaternion(rotation).normalize();
    surface.normals.push(normal.x, normal.y, normal.z);
    const uneven = size * (1 + Math.sin(point.x * 7 + point.z * 4) * 0.09 + Math.cos(point.z * 8 - point.y * 5) * 0.06);
    point.set(point.x * uneven, point.y * uneven * aspect, point.z * uneven * 0.83).applyQuaternion(rotation);
    point.x += x;
    point.y += height;
    color.multiplyScalar(0.52 + 0.48 * smooth(-0.45, -0.25, point.y));
    point.z += z;
    surface.vertex(point, color);
    surface.uv.push((point.x + point.y * 0.63) * 0.59, (point.z - point.y * 0.78) * 0.59);
    surface.indices.push(start + i);
  }
}

export function makeForest() {
  const random = seededRandom(39421);
  const wood = new Surface();
  const stones = new Surface();
  const litter = new Surface();
  const foliage = new Surface();
  const markers = new Surface();
  const trees = [...treeAnchors];
  for (let i = 0; i < 52; i++) {
    const x = (random() - 0.5) * 43;
    const z = -5 - random() * 29;
    if (Math.abs(x - riverCenter(z)) > riverWidth(z) + 0.5 && clearing(x, z) < 0.12) {
      trees.push([x, z, 7.1 + random() * 8.4]);
    }
  }
  trees.forEach(([x, z, height], index) => addTree(wood, foliage, x, z, height, index, random));

  const contacts: Contact[] = trees.map(([x, z, height]) => [x, z, height * 0.17]);
  const stone = new IcosahedronGeometry(1, 2);
  for (let i = 0; i < 236; i++) {
    const z = -23 + random() * 35;
    const side = i % 2 === 0 ? -1 : 1;
    const edge = riverCenter(z) + side * (riverWidth(z) - 0.09 + random() * 1.18);
    const x = i < 82 ? edge : (random() - 0.5) * 34;
    const sandCover = clearing(x, z);
    if (Math.abs(x - riverCenter(z)) < riverWidth(z) - 0.12) continue;

    if (sandCover < 0.42) {
      addPlant(foliage, x, z, 0.42 + random() * 1.36,
        leafColors[i % leafColors.length], random, i % 9 === 0 && z > -12);
    }
    const size = sandCover > 0.52 ? 0.035 + random() * 0.16 : 0.13 + random() ** 2 * 1.02;
    contacts.push([x + 0.27, z + 0.15, size * 1.55]);
    if (sandCover < 0.42) contacts.push([x, z, 0.72]);
    addStone(stones, stone, x + 0.27, z + 0.15, size, random);
  }

  const accents = [[5.4, 5.8, 1.6], [5.9, 4.7, 1.9], [-5.3, 6.8, 1.55],
    [-3.6, -4.0, 1.3], [4.0, -5.2, 1.8], [6.8, -2.8, 1.8], [-10.0, 4.2, 1.8]];
  accents.forEach(([x, z, size], i) => addPlant(foliage, x, z, size, leafColors[i % leafColors.length], random, i === 3 || i === 5));
  const bracts = new Color('#b54427');
  const stem = new Color('#748c36');
  for (const [x, z, height] of [[-4.6, 6.4, 1.15], [3.65, -4.5, 0.95], [7.3, 3.4, 0.82]]) {
    const base = new Vector3(x, terrainHeight(x, z), z);
    const top = base.clone().add(new Vector3(0.12, height, 0));
    addWood(markers, [base, top], [0.022, 0.008], 1, z, stem);
    for (let bract = 0; bract < 8; bract++) {
      const t = bract / 8;
      addLeaf(markers, base.clone().lerp(top, 0.58 + t * 0.42), bract * 2.4,
        0.23 - t * 0.14, 0.067 - t * 0.039, 0.09, bracts, 5, 0, -1);
    }
  }
  for (const [z, side, size] of [[-5.6, 1, 0.74], [-3.4, -1, 0.88], [-1.5, 1, 0.55], [2.4, -1, 0.77], [5.1, 1, 0.54]]) {
    addStone(stones, stone, riverCenter(z) + side * (riverWidth(z) - 0.19), z, size, random);
    addStone(stones, stone, riverCenter(z + 0.4) + side * (riverWidth(z + 0.4) - 0.43), z + 0.4, size * 0.62, random);
  }
  addStone(stones, stone, -3.3, -4.4, 1.57, random);
  addStone(stones, stone, 4.6, -4.8, 1.45, random);
  const dryLeaf = new Color('#8b725a');
  for (let i = 0; i < 520; i++) {
    const x = -6.1 + random() * 15;
    const z = -7.6 + random() * 18;
    if (Math.abs(x - riverCenter(z)) < riverWidth(z) + 0.42 || random() < clearing(x, z) * 0.46) continue;
    const size = 0.10 + random() * 0.26;
    addLeaf(litter, new Vector3(x, terrainHeight(x, z) + 0.032, z), random() * TAU,
      size, size * 0.43, size * 0.14, dryLeaf.clone().multiplyScalar(0.55 + random() * 0.84), 4, 0, 3);
  }
  for (const [x, z, dx, dz] of [[7.9, 4.7, -2.85, 0.26], [6.2, 5.6, -1.65, -0.1], [4.6, -2.9, -1.25, 0.62], [-3.7, -2.5, 1.2, 0.84]]) {
    const middleX = x + dx * 0.54;
    const middleZ = z + dz * 0.47;
    addWood(wood, [new Vector3(x, terrainHeight(x, z) - 0.024, z),
      new Vector3(middleX, terrainHeight(middleX, middleZ) + 0.065, middleZ),
      new Vector3(x + dx, terrainHeight(x + dx, z + dz) - 0.015, z + dz)], [0.15, 0.085, 0.009], 0.73, x);
  }
  const rope = new Color('#dba951');
  const stakes = [[-1.65, 3.85], [2.55, 3.25], [1.75, 0.3], [-1.75, 0.8]].map(([x, z]) => {
    const base = new Vector3(x, terrainHeight(x, z) - 0.05, z);
    const tie = base.clone().add(new Vector3(0.02, 0.52, 0));
    addWood(wood, [base, tie.clone().addScaledVector(UP, 0.105), tie.clone().addScaledVector(UP, 0.119)],
      [0.063, 0.056, 0], 0.78, x);
    addWood(markers, [tie.clone().addScaledVector(UP, -0.025), tie.clone().addScaledVector(UP, 0.035)], [0.067, 0.067], 1, z, rope);
    return tie;
  });
  stakes.forEach((tie, i) => {
    const next = stakes[(i + 1) % stakes.length];
    const middle = tie.clone().lerp(next, 0.5).addScaledVector(UP, -0.15);
    addWood(markers, [tie, middle, next], [0.013, 0.012, 0.013], 1, i, rope);
  });
  for (let i = 0; i < 115; i++) {
    const z = -5 - random() * 24;
    const x = -25 + random() * 36;
    if (Math.abs(x - riverCenter(z)) < riverWidth(z) + 0.75) continue;
    addPlant(foliage, x, z, 0.6 + random() * 1.65, leafColors[i % leafColors.length], random);
    if (i % 3 === 0) addStone(stones, stone, x - 0.4, z, 0.4 + random() * 1.45, random);
  }
  // Independent detail seed preserves the established canopy and clearing.
  const detail = seededRandom(731);
  // Close the exposed left horizon behind the near riverbank.
  const grove = seededRandom(611);
  for (const [i, [x, z, h]] of [[-13, 5, 11], [-16, 6, 9], [-18, 3, 13],
    [-20, 5, 11], [-23, 1, 14], [-17, 1, 10]].entries()) {
    addTree(wood, foliage, x, z, h, 80 + i, grove);
    contacts.push([x, z, 1.7]);
    for (let j = 0; j < 5; j++) {
      addPlant(foliage, x + grove() * 4, z - grove() * 3, 1.2 + grove(), leafColors[j], grove);
    }
  }
  for (const [x, z, size] of [[5.2, 6.9, 1.47], [4.3, 5.5, 1.24], [-4.1, 5.8, 1.35],
    [-3.6, 0.2, 0.85], [-2.9, -3.5, 1.18], [3.4, -3.4, 1.24], [-9.3, 3.3, 1.4]]) {
    addPlant(foliage, x, z, size, leafColors[2], detail, true);
    contacts.push([x, z, size * 0.66]);
  }
  // Sedges follow the banks and break up the outline of the sand.
  for (let i = 0; i < 320; i++) {
    const z = detail() * 17 - 9;
    const x = i < 160 ? riverCenter(z) + (i % 2 ? 1 : -1) * (riverWidth(z) + 0.28 + detail() * 0.6)
      : (detail() - 0.5) * 17;
    if (clearing(x, z) > 0.69 || terrainHeight(x, z) < -0.38) continue;
    const base = new Vector3(x, terrainHeight(x, z) - 0.04, z);
    const size = 0.18 + detail() * 0.42;
    for (let blade = 0; blade < 8; blade++) {
      const angle = blade * 2.4 + x;
      addLeaf(foliage, base, angle, size * (0.34 + detail()), size * 0.085,
        size * (0.5 + detail()), leafColors[i % 5], 3, angle + z, 1);
    }
  }
  for (const [z, offset, size] of [[-4, 0.6, 0.52], [-0.8, -0.76, 0.68], [1.6, 0.71, 0.44],
    [3.9, -0.54, 0.56], [6, 0.72, 0.61]]) {
    const x = riverCenter(z) + offset * riverWidth(z);
    addStone(stones, stone, x, z, size, detail, -0.48, 0.42);
    addStone(stones, stone, x + 0.32, z + size, size * 0.48, detail, -0.47, 0.52);
  }
  stone.dispose();

  return {
    terrain: makeTerrain(random, contacts),
    wood: wood.geometry(),
    stones: stones.geometry(),
    litter: litter.geometry(),
    foliage: foliage.geometry(),
    markers: markers.geometry(),
  };
}

export function makeRiver() {
  const positions = [];
  const uv = [];
  const riverbed = [];
  const indices = [];
  const edges = 180;
  const columns = 16;
  for (let edge = 0; edge <= edges; edge++) {
    const z = -36 + edge * 54 / edges;
    const center = riverCenter(z);
    const width = riverWidth(z) + 0.64;
    for (let column = 0; column <= columns; column++) {
      const across = column / columns;
      const x = center + (across * 2 - 1) * width;
      const next = positions.length / 3;
      positions.push(x, -0.43, z);
      uv.push(across, z);
      riverbed.push(-0.43 - terrainHeight(x, z));
      if (edge > 0 && column > 0) {
        indices.push(next - columns - 2, next - 1, next, next - columns - 2, next, next - columns - 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setAttribute('riverbed', new Float32BufferAttribute(riverbed, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
