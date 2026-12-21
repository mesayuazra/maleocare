import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import {
  BufferGeometry, DoubleSide, DynamicDrawUsage, Float32BufferAttribute,
  SRGBColorSpace, TextureLoader, Vector4, type Texture,
} from 'three';
import { terrainHeight } from './geometry';
import { digger, walker, type Pose } from './maleoMotion';

const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

// Landmarks are measured on a 760-unit square of the original idle painting.
// The two leg strips overlap behind the belly. No pose textures are blended.
function makeBird() {
  const geometry = new BufferGeometry();
  const uv: number[] = [];
  const indices: number[] = [];
  const points: { x: number; y: number; part: number }[] = [];
  function patch(part: number, left: number, right: number, top: number, bottom: number, columns: number, rows: number) {
    for (let row = 0; row <= rows; row++) {
      for (let column = 0; column <= columns; column++) {
        const y = top + (bottom - top) * row / rows;
        // Crop the thigh where the illustration overlaps the tail.
        const edge = part === 0 ? left + 79 * (1 - smooth((y - 490) / 82)) : left;
        const x = edge + (right - edge) * column / columns;
        const i = points.length;
        points.push({ x, y, part });
        uv.push(x / 760, 1 - y / 760);
        if (row && column) indices.push(i - columns - 2, i - 1, i, i - columns - 2, i, i - columns - 1);
      }
    }
  }
  patch(1, 401, 600, 480, 760, 10, 28);
  patch(0, 239, 401, 480, 760, 10, 28);
  patch(2, 0, 760, 0, 502, 38, 26);
  const vertices = new Float32BufferAttribute(new Float32Array(points.length * 3), 3);
  vertices.setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', vertices);
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);

  const shadow = new Vector4();
  const contact = new Vector4();
  function update(pose: Pose, size: number) {
    const { direction, x, z, lean, nod, feet } = pose;
    const scale = 0.00183 * size;
    const hip = terrainHeight(x, z) + (0.59 + pose.rise) * size;
    const ground = feet.map(foot => terrainHeight(foot.x, z));
    shadow.set(x, z, feet[0].x, feet[1].x);
    contact.set(1 - feet[0].lift * 6, 1 - feet[1].lift * 6, direction * lean, size);
    const cos = Math.cos(lean), sin = Math.sin(lean);
    points.forEach(({ x: px, y: py, part }, i) => {
      if (part === 2) {
        // Flex the neck progressively above the shoulder. The skull stays rigid.
        const angle = nod * smooth((261 - py) / 110) * smooth((px - 430) / 96);
        const a = Math.cos(angle), b = Math.sin(angle);
        const u = 166 + (px - 550) * a - (py - 206) * b;
        const v = -191 + (px - 550) * b + (py - 206) * a;
        vertices.setXYZ(i, x + direction * scale * (u * cos - v * sin),
          hip - scale * (v * cos + u * sin), z);
        return;
      }

      const foot = feet[part];
      const ankle = part ? 471 : 296;
      const knee = part ? 424 : 321;
      const heel = part ? 722 : 739;
      const axis = knee + (ankle - knee) * smooth((py - 550) / 132);
      const stride = smooth((py - 506) / 159);
      const root = x + direction * scale * ((knee - 384) * cos - 83 * sin);
      const legX = root + (foot.x - root) * stride + direction * scale * (px - axis) * (1 + (size - 1) * 0.6);
      const level = ground[part] + foot.lift;
      const joint = hip - scale * (83 * cos + (knee - 384) * sin);
      const t = Math.min(1, (py - 480) / (673 - 480));
      const legY = joint + (level + scale * (heel - 673) - joint) * t - scale * Math.max(0, py - 673);
      // Follow the slope under the toes as well as the center of the foot.
      const toes = py > 670 ? terrainHeight(legX, z) - ground[part] : 0;
      const attach = 1 - smooth((py - 480) / 54);
      const topX = x + direction * scale * ((px - 384) * cos - 83 * sin);
      const topY = hip - scale * (83 * cos + (px - 384) * sin);
      vertices.setXYZ(i, legX + (topX - legX) * attach, legY + toes + (topY - joint) * attach,
        z - (part ? 0.004 : 0.002));
    });
    vertices.needsUpdate = true;
  }
  return { geometry, shadow, contact, update };
}

// Project soft foot and body shadows onto the actual sand surface, including
// the rims of the scrapes. No coplanar shadow cards or extra shadow renders.
function castShadow(name: string) {
  return `
    vec2 delta${name} = sandXZ - ${name}.xy;
    vec2 toe${name} = sandXZ.xx - ${name}.zw;
    vec2 weight${name} = exp(-toe${name} * toe${name} * 59.0 - vec2(delta${name}.y * delta${name}.y * 164.0));
    vec2 body${name} = (delta${name} / motion${name}.w + vec2(0.21 - 0.09 * motion${name}.z, -0.12)) * vec2(2.0, 3.9);
    diffuseColor.rgb *= 1.0 - 0.38 * exp(-dot(body${name}, body${name}))
      - 0.39 * min(1.0, dot(weight${name}, motion${name}.xy));
  `;
}

export function MaleoPair({ terrain, sand, animate, diggingOnly }: { terrain: BufferGeometry; sand: Texture; animate: boolean; diggingOnly?: boolean }) {
  const painting = useLoader(TextureLoader, '/assets/zones/nest-a/maleo-idle.png');
  const texture = useMemo(() => {
    const map = painting.clone();
    map.colorSpace = SRGBColorSpace;
    map.needsUpdate = true;
    return map;
  }, [painting]);
  const birds = useMemo(() => diggingOnly ? [makeBird()] : [makeBird(), makeBird()], [diggingOnly]);
  const elapsed = useRef(0);
  useEffect(() => () => {
    birds.forEach(bird => bird.geometry.dispose());
    texture.dispose();
  }, [birds, texture]);
  useFrame(({ size }, delta) => {
    if (animate) elapsed.current += Math.min(delta, 0.1);
    // Compensate for the wider vertical field of view on small screens.
    const scale = 1 + 0.26 * smooth((580 - size.width) / 240);
    birds[0].update(digger(elapsed.current), scale);
    birds[1]?.update(walker(elapsed.current), scale);
  });

  return (
    <>
      <mesh geometry={terrain} receiveShadow>
        <meshStandardMaterial map={sand} vertexColors roughness={1} onBeforeCompile={shader => {
          shader.uniforms.birdA = { value: birds[0].shadow };
          shader.uniforms.motionbirdA = { value: birds[0].contact };
          if (birds[1]) {
            shader.uniforms.birdB = { value: birds[1].shadow };
            shader.uniforms.motionbirdB = { value: birds[1].contact };
          }
          shader.vertexShader = 'varying vec2 sandXZ;\n' + shader.vertexShader.replace(
            '#include <begin_vertex>', '#include <begin_vertex>\nsandXZ = position.xz;');
          shader.fragmentShader = 'varying vec2 sandXZ; uniform vec4 birdA, birdB, motionbirdA, motionbirdB;\n'
            + shader.fragmentShader.replace('#include <color_fragment>',
              '#include <color_fragment>\n' + castShadow('birdA') + (birds[1] ? castShadow('birdB') : ''));
        }} />
      </mesh>
      {birds.map(bird => (
        <mesh name={bird === birds[0] ? "digging-maleo" : "walking-maleo"} key={bird.geometry.uuid} geometry={bird.geometry} frustumCulled={false}>
          <meshBasicMaterial map={texture} side={DoubleSide} alphaTest={0.32} alphaToCoverage color="#fff3df" toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}
