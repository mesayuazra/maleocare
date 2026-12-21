import { useFrame, useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import { DoubleSide, PlaneGeometry, TextureLoader, Vector4, MathUtils, type Texture, type BufferGeometry } from 'three';
import { walker } from '@/components/habitat/nest-a-3d/maleoMotion';
import { terrainHeight } from '@/components/habitat/nest-a-3d/geometry';

const smooth = MathUtils.smoothstep;

// Split the original painting at the belly so the feet can plant independently.
function patch(left: number, right: number, top: number, bottom: number) {
  const mesh = new PlaneGeometry(1, 1, top ? 10 : 42, 28);
  const uv = mesh.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const y = bottom - uv.getY(i) * (bottom - top);
    const start = left === 239 ? left + 79 * (1 - smooth(y, 490, 572)) : left;
    uv.setXY(i, (start + uv.getX(i) * (right - start)) / 760, 1 - y / 760);
  }
  return mesh;
}

export function Clearing({ ground, sand, clock }: {
  ground: BufferGeometry; sand: Texture; clock: { value: number };
}) {
  const bird = useLoader(TextureLoader, '/assets/zones/nest-a/maleo-idle.png');
  const parts = useMemo(() => [patch(239,401,480,760), patch(401,600,480,760), patch(0,760,0,502)], []);
  const shade = useMemo(() => new Vector4(), []);
  useFrame(({ size }) => {
    const pose = walker(clock.value);
    const { direction, feet, lean, nod } = pose;
    const x = pose.x - 1.2;
    const z = -1.15 + 0.12 * Math.cos(x * 1.5);
    const scale = size.width < 600 ? 0.0021 : 0.00184;
    const hip = terrainHeight(x,z) + (320 + pose.rise * 540) * scale;
    shade.set(x,z,feet[0].x - 1.2,feet[1].x - 1.2);
    parts.forEach(({ attributes: { uv, position } }, part) => {
      const foot = feet[part];
      const ankle = part ? 471 : 296;
      const knee = part ? 424 : 321;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i)*760, v = (1-uv.getY(i))*760;
        const angle = nod * (1-smooth(v,151,261)) * smooth(u,430,526);
        const a = (u-550)*Math.cos(angle) - (v-206)*Math.sin(angle) + 166;
        const b = (u-550)*Math.sin(angle) + (v-206)*Math.cos(angle) - 191;
        let px = x + direction * scale * (a*Math.cos(lean)-b*Math.sin(lean));
        let py = hip - scale * (a*Math.sin(lean)+b*Math.cos(lean));
        if (foot) {
          const axis = MathUtils.lerp(knee, ankle, smooth(v,550,682));
          const blend = smooth(v,495,675);
          px = MathUtils.lerp(px, foot.x - 1.2 + direction * scale * (u-axis), blend);
          const heel = part ? 722 : 739;
          const floor = terrainHeight(px,z) + foot.lift;
          py = MathUtils.lerp(py, floor + (heel-v)*scale, smooth(v,490,670));
        }
        position.setXYZ(i, px, py, z - (2-part)*0.003);
      }
      position.needsUpdate = true;
    });
  });
  return <>
    <mesh name="nest-terrain" geometry={ground} receiveShadow>
      <meshStandardMaterial vertexColors map={sand} roughness={1} onBeforeCompile={s => {
        s.uniforms.track = { value: shade };
        s.vertexShader = 'varying vec2 groundXZ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngroundXZ = position.xz;');
        s.fragmentShader = 'varying vec2 groundXZ; uniform vec4 track;\n' + s.fragmentShader.replace('#include <color_fragment>', `
          #include <color_fragment>
          vec2 d = (groundXZ-track.xy+vec2(.12,-.06))*vec2(2.2,4.);
          vec2 steps = groundXZ.xx-track.zw;
          diffuseColor.rgb *= 1.-.37*exp(-dot(d,d))-.38*dot(vec2(1.),exp(-steps*steps*70.-pow(abs(groundXZ.y-track.y)*12.,2.)));
        `);
      }} />
    </mesh>
    {parts.map(g => <mesh key={g.uuid} geometry={g} frustumCulled={false}>
      <meshBasicMaterial map={bird} side={DoubleSide} alphaTest={0.32} alphaToCoverage color="#fff3df" toneMapped={false}/>
    </mesh>)}
  </>;
}
