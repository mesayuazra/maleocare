import {
  BufferGeometry, Color, Float32BufferAttribute, IcosahedronGeometry,
  CatmullRomCurve3, Quaternion, Vector3,
} from 'three';

const TAU = Math.PI * 2;
const UP = new Vector3(0, 1, 0);
const sand = new Color('#fff6e2');
const humus = new Color('#85814a');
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

// Shared world-space surface for vegetation, digging traces and future foot placement.
const scrapes = [[1.6, 1.35, 1], [-2.35, -1.8, 0.89], [2.9, -3.1, 0.55]];
function margin(x: number, z: number) {
  const edge = Math.hypot((x + 0.28 * Math.sin(z)) / 6.9, (z + 0.85) / 7.4);
  return smooth(0.76, 1.22, edge + 0.057 * Math.sin(2 * x + z * 1.7));
}

export function terrainHeight(x: number, z: number) {
  const dune = margin(x, z) * (0.52 + 0.29 * Math.sin(0.77 * x + z * 0.4)
    + 0.21 * Math.cos(z * 1.4 - x * 0.27));
  const coast = smooth(7, 14, -z + Math.cos(0.46 * x) * 1.7);
  let y = dune - coast * 2.6 + 0.085 * Math.sin(x * 0.81 + z) + 0.048 * Math.cos(x * 2 - z);
  for (const [cx, cz, size] of scrapes) {
    const r = Math.hypot((x - cx) * 0.82, z - cz) / size;
    y += size * (0.21 * Math.exp(-11 * (r - 0.83) ** 2) - 0.30 * Math.exp(-4 * r * r));
  }
  return y;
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
  const columns = 288;
  const rows = 196;
  const color = new Color();
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const x = -22 + column * 44 / columns;
      const z = -16 + row * 28 / rows;
      const drift = Math.sin(1.7 * x + Math.cos(2.1 * z)) * Math.sin(z * 1.45 - x * 0.7);
      const height = terrainHeight(x, z);
      const scuff = scrapes.reduce((sum, [cx, cz, size]) => {
        const r = Math.hypot((x - cx) * 0.82, z - cz) / size;
        return sum + Math.exp(-2.8 * r * r);
      }, 0);
      color.copy(sand).lerp(humus, margin(x, z) * (0.78 + drift * 0.2))
        .multiplyScalar((0.94 - scuff * 0.42 + random() * 0.09 + drift * 0.07) * (1 + Math.min(0, height) * 0.28));
      const index = terrain.vertex(new Vector3(x, height, z), color);
      if (column > 0 && row > 0) terrain.quad(index - columns - 2, index - 1, index, index - columns - 1);
    }
  }

  // Bake soft contact shading only into nearby ground vertices. No extra render pass.
  for (const [x, z, radius] of contacts) {
    const first = Math.max(0, Math.floor((x - radius + 22) * columns / 44));
    const last = Math.min(columns, Math.ceil((x + radius + 22) * columns / 44));
    const top = Math.max(0, Math.floor((z - radius + 16) * rows / 28));
    const bottom = Math.min(rows, Math.ceil((z + radius + 16) * rows / 28));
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
      if (tile >= 0) shape.lerp(white, 0.67);
      shape.multiplyScalar(0.73 + t * 0.57 + side * 0.065);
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
  const gray = new Color('#dfd3c2');
  const color = new Color();
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i);
    const mossCover = smooth(0.12, 0.77, point.y + Math.sin(point.x * 13 + point.z * 9) * 0.44);
    color.copy(gray).lerp(moss, mossCover * 0.87).multiplyScalar(1.19 + Math.sin(point.x * 9 + point.y * 11) * 0.19);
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

// A curved rachis with paired, individually drooping leaflets.
function palm(wood: Surface, leaves: Surface, path: Vector3[], span: number, phase: number) {
  const crown = path[path.length - 1];
  addWood(wood, path, [0.13, 0.078, 0.054, 0.048, 0.065].map(r => r * span), 1.34, phase);
  for (let i = 0; i < 15; i++) {
    const angle = i * 2.4 + phase;
    const forward = new Vector3(Math.cos(angle), 0, Math.sin(angle));
    const reach = span * (0.96 - i * 0.026);
    const at = (t: number) => crown.clone().addScaledVector(forward, t * reach)
      .addScaledVector(UP, span * t * (1.09 + i * 0.083 - t * 1.46));
    addWood(wood, [crown, at(0.33), at(0.66), at(1)], [0.047, 0.035, 0.02, 0.006], 1, angle, moss);
    for (let j = 2; j <= 18; j++) {
      const t = j / 18;
      const length = span * (0.12 + Math.sin(t * 3.1) * 0.23);
      for (const side of [-1, 1]) {
        addLeaf(leaves, at(t), angle + side * (1.26 - 0.78 * t), length, span * 0.073,
          length * (0.15 - t * 0.43), leafColors[(i + 2) % 5], 4, angle + t, 1);
      }
    }
  }
}

// Layered headlands beyond the water, with a separate profile for each ridge.
function headlands() {
  const hills = new Surface();
  for (const [cx, z, width, height, hue] of [
    [-46, -70, 51, 12, 0x64959b], [48, -64, 43, 8, 0x75a7aa],
    [-28, -38, 23, 6.5, 0x437e76], [33, -31, 26, 5.3, 0x50846e],
  ]) {
    for (let j = 0; j <= 16; j++) {
      for (let i = 0; i <= 180; i++) {
        const t = i / 90 - 1;
        const x = cx + t * width;
        const ridge = 0.78 + 0.14 * Math.sin(x * 0.51) + 0.06 * Math.cos(x * 1.3) + 0.025 * Math.sin(x * 5);
        const y = height * (1 - t * t) * ridge * Math.sin(j * Math.PI / 16) - 1.7;
        const p = new Vector3(x, y, z + j * 0.86 + Math.sin(x * 0.5));
        const n = hills.vertex(p, new Color(hue).multiplyScalar(0.84 + y * 0.048 + 0.09 * Math.sin(x + j)));
        if (i && j) hills.quad(n - 182, n - 1, n, n - 181);
      }
    }
  }
  return hills.geometry();
}

export function makeCoast() {
  const random = seededRandom(817);
  const wood = new Surface();
  const foliage = new Surface();
  const stones = new Surface();
  const litter = new Surface();
  const flowers = new Surface();
  const contacts: Contact[] = [];
  const ground = (x: number, z: number) => new Vector3(x, terrainHeight(x, z), z);

  // Wind-shaped beach almond. Each limb terminates in a low spreading crown.
  const foot = ground(-6.8, 0.4);
  const fork = new Vector3(-7.45, 2.9, 0.05);
  addWood(wood, [foot.clone().addScaledVector(UP, -0.38), new Vector3(-6.64, 1.42, 0.43),
    fork, new Vector3(-7.5, 4.3, -0.8), new Vector3(-8.1, 6.45, -1)], [1.08, 0.65, 0.54, 0.29, 0.04], 1, 2);
  contacts.push([-6.8, 0.4, 2.2]);
  for (const [x, z] of [[-3.5, 2.3], [-4.2, -1.3], [-6, 4], [-8, 2], [-7.8, -2.2]]) {
    addWood(wood, [new Vector3(-6.7, 1.78, 0.34), ground((x - 6.8) / 2, z * 0.35).addScaledVector(UP, 0.21),
      ground(x - 0.35, z * 0.8), ground(x, z)], [0.39, 0.24, 0.093, 0.01], 1, x);
  }
  function canopy(center: Vector3, size: number) {
    for (let i = 0; i < 92; i++) {
      const r = size * Math.sqrt(random());
      const a = i * 2.4;
      const bud = center.clone().add(new Vector3(Math.cos(a) * r,
        size * (random() * 0.36 - 0.38 * (r / size) ** 2), Math.sin(a) * r));
      for (let j = 0; j < 6; j++) {
        const length = size * (0.21 + random() * 0.28);
        addLeaf(foliage, bud, a + j, length, length * 0.39, length * (0.16 + random() * 0.5),
          leafColors[i % 5], 3, a + j * 0.18, i % 3);
      }
    }
  }
  for (const [x, y, z, size] of [[-3.7, 4.65, -1, 2.14], [-5.4, 5.95, 1, 2.7],
    [-9, 4.6, -3, 3], [-7.9, 6.5, -1, 2.8], [-5.8, 3.95, -3.4, 1.62]]) {
    const tip = new Vector3(x, y, z);
    const elbow = fork.clone().lerp(tip, 0.52).add(new Vector3(-0.1, -0.43, 0.3));
    addWood(wood, [fork, elbow, tip], [0.37, 0.22, 0.05], 1.04, x);
    for (const side of [-1, 1]) {
      addWood(wood, [elbow, tip.clone().lerp(elbow, 0.41).addScaledVector(UP, 0.22),
        tip.clone().add(new Vector3(0.55 * side, -0.16, side * size * 0.65))], [0.14, 0.096, 0.014], 1, z);
    }
    canopy(tip, size);
  }
  // A low, wind-pruned tree above the rocky point. Keep the lower limb
  // clear of the horizon and the roots tucked behind the sand.
  const bank = ground(7.4, -4.3);
  const split = new Vector3(7.12, 2.62, -4.44);
  addWood(wood, [bank.clone().addScaledVector(UP, -0.26), new Vector3(7.46, 1.42, -4.4),
    split, new Vector3(7.35, 3.85, -4.85), new Vector3(7.02, 5.47, -4.6)],
  [0.88, 0.56, 0.43, 0.32, 0.08], 1.17, 1.7);
  contacts.push([bank.x, bank.z, 1.65]);
  for (const [x, z] of [[5.3, -3.1], [7.2, -2.2], [9.1, -4.75]]) {
    const shoulder = bank.clone().lerp(ground(x, z), 0.42);
    shoulder.y = terrainHeight(shoulder.x, shoulder.z) + 0.12;
    addWood(wood, [new Vector3(7.43, 1.49, -4.4), shoulder, ground(x, z)],
      [0.33, 0.19, 0.012], 1.12, z);
  }
  const sprays = seededRandom(1306);
  for (const [x, y, z, spread] of [[5.59, 4.42, -4.82, 1.56], [7.23, 5.72, -4.6, 2.26],
    [9.75, 5.07, -4.2, 2.34], [8.87, 3.49, -3.2, 1.15]]) {
    const tip = new Vector3(x, y, z);
    const joint = split.clone().lerp(tip, 0.54).add(new Vector3(0.29 * Math.sin(x), -0.17, 0.34));
    addWood(wood, [split, joint, tip], [0.28, 0.17, 0.045], 1.14, x);
    for (let i = 0; i < 8; i++) {
      const angle = i * 2.4;
      const reach = 0.32 + 0.48 * Math.sqrt(i / 7);
      const bud = tip.clone().add(new Vector3(Math.cos(angle) * spread * reach,
        (sprays() - 0.38) * 0.83 - reach * reach * 0.94, Math.sin(angle) * spread * reach));
      const crotch = joint.clone().lerp(tip, 0.24 + 0.44 * (i % 3) / 2);
      const bend = crotch.clone().lerp(bud, 0.58).add(new Vector3(0.12 * Math.sin(angle), -0.08, 0.13));
      addWood(wood, [crotch, bend, bud], [0.074, 0.045, 0.009], 1.13, angle);
      for (let j = 0; j < 17; j++) {
        const a = j * 2.4 + angle;
        const r = spread * 0.39 * Math.sqrt(sprays());
        const origin = bud.clone().add(new Vector3(Math.cos(a) * r,
          0.57 * sprays() - 0.55 * r, Math.sin(a) * r));
        const tint = leafColors[(i + j) % 5].clone().multiplyScalar(1.85 - r);
        if (j % 7 === 1) tint.lerp(new Color('#ebb54f'), 0.48);
        for (let k = 0; k < 5; k++) {
          const length = 0.32 + 0.35 * sprays();
          addLeaf(foliage, origin, a + k * 1.26, length, length * 0.33,
            length * (0.08 + sprays() * 0.73), tint, 3, a + k * 0.15, j % 3);
        }
      }
    }
  }
  palm(wood, foliage, [ground(-9, -8), new Vector3(-8.8, 1.4, -8), new Vector3(-8.2, 2.4, -8),
    new Vector3(-7.4, 3.1, -8), new Vector3(-7, 4.2, -8)], 2.05, 4);

  const rock = new IcosahedronGeometry(1, 1);
  for (const [x, z, size] of [[-5, -4.8, 1.12], [-4.1, -5.4, 0.63], [5.8, 1, 1.4], [4.8, 1.8, 0.71],
    [5.45, 2.1, 0.56], [-4.7, 4, 0.86], [3.2, -7.1, 0.84], [7.3, -4, 1.6], [-7.3, -5, 1.5]]) {
    addStone(stones, rock, x, z, size, random);
    contacts.push([x, z, size * 1.55]);
  }
  for (const [x, z, size] of [[-10, -6, 2.8], [-13, -4, 3.5], [-12, -9, 2.4], [-7, -7, 2.1],
    [11, -6, 2.4], [14, -4, 2.6], [9, -8, 1.93], [7, -7, 1.25]]) {
    canopy(ground(x, z).addScaledVector(UP, size * 0.7), size);
  }
  for (const [x, z, scale] of [[-4.6, 4.7, 1.5], [-3.4, 5.4, 0.95], [4.3, 5, 1.22], [2.9, 5.8, 0.89],
    [6.9, 2, 1.08], [7.1, -1, 1.23], [-6.5, 2.1, 1.3], [-6.9, -2, 1.52], [5.3, -5, 0.99],
    [-4, -6.7, 1.22], [-2, -7.6, 0.76], [2.5, -7.9, 0.82], [7.6, -6.9, 1.78], [-9.6, -6, 1.8]]) {
    for (let i = 0; i < 12; i++) {
      const px = x + (random() - 0.5) * 2.5;
      const pz = z + (random() - 0.5) * 1.6;
      const size = scale * (0.42 + random() * 0.72);
      addPlant(foliage, px, pz, size, leafColors[i % 5], random, i === 2);
      contacts.push([px, pz, size * 0.82]);
    }
  }
  // Bank the two sides of the cove with low salt-tolerant scrub and outcrops.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const x = side * (7.5 + random() * 7);
      const z = -7.4 + random() * 6;
      const size = 0.65 + random() * 1.65;
      addStone(stones, rock, x, z, size, random, terrainHeight(x, z), 0.92);
      addPlant(foliage, x, z + 0.48, size * 1.4, leafColors[i % 5], random);
    }
  }
  const dry = new Color('#c28247');
  for (let i = 0; i < 900; i++) {
    const x = random() * 19 - 9.5;
    const z = random() * 15 - 9;
    const edge = margin(x, z);
    if (random() > 0.21 + edge * 0.9) continue;
    const size = 0.07 + random() * 0.26;
    if (i % 4 === 0) {
      addStone(stones, rock, x, z, size * (edge + 0.31), random);
    } else if (edge > 0.14 && i % 3 !== 0) {
      const base = ground(x, z).addScaledVector(UP, -0.026);
      for (let j = 0; j < 9; j++) {
        addLeaf(foliage, base, j * 2.4, size * (0.5 + random()), size * 0.13,
          size * (0.58 + random()), leafColors[i % 5], 3, x + j, 1);
      }
    } else {
      addLeaf(litter, ground(x, z).addScaledVector(UP, 0.036), random() * TAU,
        size, size * 0.4, size * 0.16, dry, 3, x, 3);
    }
  }
  // Beach creepers trace the dune lip, leaving the walking corridor open.
  const petals = new Color('#fd8cbd');
  for (const [x, z, dx, dz] of [[-4.7, 3.3, 2.7, 1.2], [4.9, 2.2, -1.75, 0.64],
    [-3.9, 6.3, 3.3, -0.42], [3.8, 6.1, -2.4, 0.52], [-3.2, -5.1, 1.95, -0.61]]) {
    for (let i = 0; i < 28; i++) {
      const t = i / 28;
      const base = ground(x + dx * t, z + dz * t + Math.sin(t * 8) * 0.23);
      const size = (0.15 + random() * 0.23) * (1 - 0.52 * t);
      for (let j = 0; j < 4; j++) {
        addLeaf(foliage, base, i + j * 1.57, size, size * 0.53, size * 0.68, leafColors[2], 4, i, 0);
      }
      if (i % 6 !== 1) continue;
      const flower = base.clone().addScaledVector(UP, size * 0.4);
      for (let j = 0; j < 5; j++) {
        addLeaf(flowers, flower, j * TAU / 5, 0.108, 0.064, 0.12, petals, 3, 0, -1);
      }
    }
  }
  // Exposed shelf, with pale fern fronds over darker leaves in the near corners.
  for (const [x, z, size] of [[4.96, -3.32, 1.04], [4.16, -3.17, 0.54], [5.42, -2.6, 0.65]]) {
    addStone(stones, rock, x, z, size, sprays, terrainHeight(x, z), 0.51);
    contacts.push([x, z, size * 1.45]);
  }
  for (const [x, z, size] of [[4.28, 2.45, 1.13], [-4.1, 3.82, 1.24], [5.86, -2.9, 1.15],
    [3.29, 5.24, 0.92], [-4.63, -3.33, 0.8]]) {
    addPlant(foliage, x, z, size, new Color('#ccdc67'), sprays, true);
  }
  // Break the rock line with upright rosettes and low, wide leaves.
  for (const [x, z, size] of [[5.96, -3.11, 1.32], [4.32, -2.87, 0.55], [5.7, 0.38, 1.22],
    [3.9, 3.71, 0.85], [-4.65, 1.3, 0.94]]) {
    const base = ground(x, z);
    for (let i = 0; i < 12; i++) {
      const inner = i / 12;
      const tint = new Color('#508367').lerp(new Color('#d7df65'), inner);
      addLeaf(foliage, base, 2.4 * i + z, size * (0.89 - inner * 0.58), size * (0.24 - inner * 0.11),
        size * (0.46 + inner * 0.87), tint, 7, i * 0.27 + x, i % 2);
    }
    contacts.push([x, z, size * 0.7]);
  }
  rock.dispose();
  return {
    terrain: makeTerrain(random, contacts), wood: wood.geometry(), stones: stones.geometry(),
    foliage: foliage.geometry(), litter: litter.geometry(), flowers: flowers.geometry(), hills: headlands(),
  };
}
