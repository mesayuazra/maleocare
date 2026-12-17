'use client';

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  BackSide, DoubleSide, PerspectiveCamera, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3,
  type DirectionalLight, type Mesh, type ShaderMaterial,
} from 'three';
import { makeCoast } from './nest-a-3d/geometry';
import { MaleoPair } from './nest-a-3d/MaleoPair';

const fogColor = '#b6deeb';
const texturePaths = ['sand', 'bark', 'stone', 'leaves'].map((name) => `/assets/zones/nest-a-3d/${name}.webp`);

const vistaVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

const skyFragment = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  float hash(vec2 p) {
    vec3 q = fract(p.xyx * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = smoothstep(0., 1., fract(p));
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
               mix(hash(i + vec2(0,1)), hash(i + 1.), f.x), f.y);
  }
  void main() {
    vec3 ray = normalize(vWorld - cameraPosition);
    vec2 p = ray.xy * vec2(6., 18.) + vec2(uTime * 0.004, 7.);
    float vapor = noise(p) * 0.52 + noise(p * 2.1) * 0.28 + noise(p * 5.) * 0.14 + noise(p * 12.) * 0.06;
    vec3 sky = mix(vec3(0.92,0.94,0.82), vec3(0.095,0.52,0.92), smoothstep(-0.035,0.19,ray.y));
    sky = mix(sky, vec3(1.,0.98,0.9), smoothstep(0.49,0.69,vapor) * 0.87);
    gl_FragColor = vec4(sky,1.);
    #include <colorspace_fragment>
  }
`;

const seaFragment = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    vec2 p = vWorld.xz;
    float farSea = smoothstep(16., 110., -p.y);
    float r = sin(p.x * 1.8 + p.y * 2.7) + sin(p.y * 3.7 - p.x * 0.61);
    float crest = sin(p.y * 9. + sin(p.x * 2. + p.y) + r * 2.4 + uTime * 0.6);
    float broken = sin(p.x * 2.1 - p.y * 5. + r + uTime * 0.37);
    float ripple = (crest + broken) * (1. - smoothstep(0.4, 3., fwidth(p.y * 6.)));
    vec3 water = mix(vec3(0.052,0.485,0.41), vec3(0.04,0.29,0.52), smoothstep(11.,37.,-p.y));
    water += 0.019 * ripple + 0.28 * smoothstep(1.35,2.,ripple);
    gl_FragColor = vec4(mix(water, vec3(0.64,0.83,0.88), farSea * 0.73),1.);
    #include <colorspace_fragment>
  }
`;

function useAmbientMotion(host: RefObject<HTMLDivElement | null>) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let intersects = true;
    const update = () => setActive(intersects && !document.hidden && !preference.matches);
    const observer = new IntersectionObserver(([entry]) => {
      intersects = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', update);
    preference.addEventListener('change', update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      preference.removeEventListener('change', update);
    };
  }, [host]);
  return active;
}

type SceneProps = {
  onUnavailable: () => void;
  onCameraAnchor?: (left: number, top: number, height: number) => void;
};

// The strap wraps the right-hand tree just below its fork. Local +Z faces
// the clearing. The lens itself supplies the HTML target's world position.
function CameraTrap({ lens }: { lens: React.RefObject<Mesh | null> }) {
  return (
    <group position={[7.21, 2.24, -4.43]} rotation-y={-0.46}>
      <mesh>
        <cylinderGeometry args={[0.53, 0.57, 0.2, 24]} />
        <meshStandardMaterial color="#453e2d" roughness={0.98} />
      </mesh>
      <group position-z={0.58}>
        <mesh>
          <boxGeometry args={[0.62, 0.85, 0.34]} />
          <meshStandardMaterial color="#72764a" roughness={0.8} />
        </mesh>
        <mesh position-z={0.18}>
          <boxGeometry args={[0.54, 0.76, 0.06]} />
          <meshStandardMaterial color="#353c2a" />
        </mesh>
        <mesh position={[0, 0.37, 0.19]}>
          <boxGeometry args={[0.63, 0.06, 0.25]} />
          <meshStandardMaterial color="#969462" />
        </mesh>
        <mesh position-z={0.23} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.2, 0.2, 0.11, 24]} />
          <meshStandardMaterial color="#1d201b" />
        </mesh>
        <mesh position-z={0.29}>
          <ringGeometry args={[0.127, 0.164, 32]} />
          <meshBasicMaterial color="#dfc584" />
        </mesh>
        <mesh ref={lens} position-z={0.29}>
          <circleGeometry args={[0.127, 32]} />
          <meshBasicMaterial color="#0a1a20" />
        </mesh>
        <mesh position={[-0.045, 0.048, 0.294]}>
          <circleGeometry args={[0.035, 12]} />
          <meshBasicMaterial color="#d7f0f4" />
        </mesh>
        <mesh position={[0, -0.283, 0.22]}>
          <boxGeometry args={[0.29, 0.091, 0.035]} />
          <meshBasicMaterial color="#c3bb91" />
        </mesh>
      </group>
    </group>
  );
}

function Coast({ animate, onUnavailable, onCameraAnchor }: SceneProps & { animate: boolean }) {
  const { gl, camera, size, invalidate } = useThree();
  // Resolve suspended textures before allocating the procedural meshes.
  const images = useLoader(TextureLoader, texturePaths);
  const coast = useMemo(() => makeCoast(), []);

  const [grain, bark, stone, leaves] = useMemo(() => images.map((image, index) => {
    const texture = image.clone();
    texture.colorSpace = SRGBColorSpace;
    if (index < 3) texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    return texture;
  }), [gl, images]);
  const sun = useRef<DirectionalLight>(null);
  const lens = useRef<Mesh>(null);

  const sky = useRef<ShaderMaterial>(null);
  const sea = useRef<ShaderMaterial>(null);
  const windTime = useRef({ value: 0 });
  const time = useRef(0);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useEffect(() => {
    const aspect = size.width / size.height;
    const narrow = aspect < 1.4;
    camera.position.set(0, narrow ? 5.2 : 4.5, narrow ? 14.2 : 12);
    camera.lookAt(0, 1.08, -2);
    if (camera instanceof PerspectiveCamera) {
      // Preserve the approved viewpoint. On tall screens extend the vertical
      // field to keep both sides of the clearing in the horizontal frame.
      const halfField = onCameraAnchor && aspect < 1
        ? Math.atan(Math.tan(53 * Math.PI / 360) / Math.max(aspect, 0.4))
        : (narrow ? 53 : 46) * Math.PI / 360;
      camera.setFocalLength(camera.getFilmHeight() / (2 * Math.tan(halfField)));
    }
    if (onCameraAnchor && lens.current) {
      camera.updateMatrixWorld();
      const center = lens.current.getWorldPosition(new Vector3());
      const top = center.clone().add(new Vector3(0, 0.43, 0)).project(camera);
      center.project(camera);
      onCameraAnchor((1 + center.x) * 50, (1 - center.y) * 50, (top.y - center.y) * size.height);
    }
    invalidate();
  }, [camera, size.width, size.height, invalidate, onCameraAnchor]);

  useEffect(() => {
    const canvas = gl.domElement;
    const contextLost = (event: Event) => {
      event.preventDefault();
      onUnavailable();
    };
    canvas.addEventListener('webglcontextlost', contextLost);
    return () => canvas.removeEventListener('webglcontextlost', contextLost);
  }, [gl, onUnavailable]);

  useEffect(() => () => {
    coast.terrain.dispose();
    coast.wood.dispose();
    coast.stones.dispose();
    coast.litter.dispose();
    coast.foliage.dispose();
    coast.hills.dispose();
    coast.flowers.dispose();
    grain.dispose();
    bark.dispose();
    stone.dispose();
    leaves.dispose();
  }, [coast, grain, bark, stone, leaves]);

  useEffect(() => {
    if (!animate) return;
    // The scene is fixed, so an ambient 30 fps is enough for small changes.
    const timer = window.setInterval(invalidate, 1000 / 30);
    return () => window.clearInterval(timer);
  }, [animate, invalidate]);

  // Let the camera draw the textured casters before the first shadow pass.
  // Shadow-first initialization can leave only their shadows visible in Edge.
  function cacheCoastShadows() {
    const light = sun.current;
    if (!light || light.castShadow) return;
    light.castShadow = true;
    light.shadow.needsUpdate = true;
    invalidate(); // Also request the shadowed frame when ambient motion is paused.
  }

  useFrame((_, delta) => {
    if (!animate) return;
    time.current += Math.min(delta, 0.05);
    const seconds = time.current;
    windTime.current.value = seconds;
    if (sky.current) sky.current.uniforms.uTime.value = seconds;
    if (sea.current) sea.current.uniforms.uTime.value = seconds;
    if (sun.current) sun.current.intensity = 3.65 + Math.sin(seconds * 0.28) * 0.06;
  });

  return (
    <>
      <color attach="background" args={[fogColor]} />
      <fogExp2 attach="fog" args={[fogColor, 0.014]} />
      <hemisphereLight args={['#e2f2ff', '#ad845d', 2.28]} />
      <directionalLight position={[8, 6, 9]} color="#e2e9cd" intensity={0.62} />
      <directionalLight
        ref={sun}
        position={[8, 12, -5]}
        color="#fff0c9"
        intensity={3.65}
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-far={49}
        shadow-normalBias={0.036}
        shadow-radius={2.4}
        shadow-autoUpdate={false}
      />
      <MaleoPair terrain={coast.terrain} sand={grain} animate={animate} />
      {onCameraAnchor && <CameraTrap lens={lens} />}
      <mesh geometry={coast.wood} castShadow receiveShadow>
        <meshStandardMaterial map={bark} bumpMap={bark} bumpScale={0.045} vertexColors roughness={0.96} />
      </mesh>
      <mesh geometry={coast.stones} castShadow receiveShadow>
        <meshStandardMaterial map={stone} bumpMap={stone} bumpScale={0.055} vertexColors roughness={0.98} />
      </mesh>
      <mesh geometry={coast.flowers}>
        <meshStandardMaterial vertexColors side={DoubleSide} />
      </mesh>
      <mesh geometry={coast.hills}>
        <meshBasicMaterial vertexColors />
      </mesh>
      <mesh geometry={coast.litter} receiveShadow>
        <meshStandardMaterial map={leaves} alphaTest={0.4} vertexColors side={DoubleSide} roughness={1} />
      </mesh>
      <mesh geometry={coast.foliage} castShadow receiveShadow onAfterRender={cacheCoastShadows}>
        <meshStandardMaterial map={leaves} alphaTest={0.42} vertexColors side={DoubleSide} roughness={0.87} onBeforeCompile={(shader) => {

          // Let a little warm light through the painted leaf blades.
          shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
            outgoingLight += diffuseColor.rgb * vec3(0.24, 0.27, 0.13);
            #include <opaque_fragment>
          `);
          shader.uniforms.uWindTime = windTime.current;
          shader.vertexShader = 'uniform float uWindTime; attribute vec2 leafWind;\n' + shader.vertexShader;
          shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
            #include <begin_vertex>
            float phase = leafWind.y;
            float speed = 0.64 + 0.28 * (0.5 + 0.5 * sin(phase));
            float gust = sin(uWindTime * speed + phase) * leafWind.x;
            transformed.x += 0.10 * gust;
            transformed.y += 0.04 * gust;
            transformed.z += 0.065 * gust;
          `);
        }} />
      </mesh>
      <mesh position={[0, -1.1, -65]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[230, 130]} />
        <shaderMaterial ref={sea} uniforms={uniforms} vertexShader={vistaVertex} fragmentShader={seaFragment} />
      </mesh>
      <mesh>
        <sphereGeometry args={[165, 48, 32]} />
        <shaderMaterial ref={sky} side={BackSide} uniforms={uniforms} vertexShader={vistaVertex} fragmentShader={skyFragment} />
      </mesh>
    </>
  );
}

export function NestA3DPrototype({ onUnavailable, onCameraAnchor }: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const animate = useAmbientMotion(host);
  const [supported] = useState(() => {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  });

  useEffect(() => {
    if (!supported) onUnavailable();
  }, [supported, onUnavailable]);

  if (!supported) return null;

  return (
    <div ref={host} style={{ width: '100%', height: '100%' }} aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, 1.35]}
        camera={{ position: [0, 4.5, 12], fov: 46, near: 0.2, far: 200 }}
        shadows="percentage"
        gl={{ powerPreference: 'default', antialias: true }}
        onCreated={({ gl }) => {
          if (onCameraAnchor) gl.debug.onShaderError = onUnavailable;
        }}
      >
        <Coast animate={animate} onUnavailable={onUnavailable} onCameraAnchor={onCameraAnchor} />
      </Canvas>
    </div>
  );
}
