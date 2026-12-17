'use client';

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  Color, DoubleSide, PerspectiveCamera, RepeatWrapping, SRGBColorSpace, TextureLoader,
  type DirectionalLight, type ShaderMaterial,
} from 'three';
import { makeForest, makeRiver } from './nest-a-3d/geometry';

const fogColor = '#8d9e7c';
const texturePaths = ['sand', 'bark', 'stone', 'leaves'].map((name) => `/assets/zones/nest-a-3d/${name}.webp`);

const waterVertex = /* glsl */ `
  varying vec2 vRiver;
  varying float vDepth;
  varying float vBedDepth;
  varying vec2 vBedUv;
  attribute float riverbed;

  void main() {
    vRiver = uv;
    vBedDepth = riverbed;
    vBedUv = position.xz * 0.57;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vDepth = -viewPosition.z;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const waterFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShallow;
  uniform vec3 uReflection;
  uniform vec3 uFog;
  uniform sampler2D uBed;
  varying vec2 vRiver;
  varying float vDepth;
  varying float vBedDepth;
  varying vec2 vBedUv;

  void main() {
    float across = vRiver.x;
    float downstream = vRiver.y - uTime * 0.41;
    float current = downstream + 0.11 * sin(across * 12.0 - downstream * 1.1);
    float ripple = sin(current * 19.0 + sin(across * 24.0 + current * 2.1) * 1.36);
    float crossRipple = sin(current * 10.0 - across * 26.0 + sin(across * 14.0));
    float broken = sin(across * 35.0 + current * 3.4);
    float detail = 1.0 - smoothstep(0.32, 1.9, fwidth(current * 19.0));
    float glint = smoothstep(0.83, 1.48, ripple * 0.86 + crossRipple * 0.52 + broken * 0.44) * detail;
    float pool = 0.5 + 0.5 * sin(vRiver.y * 1.07 + across * 11.0 + sin(vRiver.y * 0.8));
    float shore = 1.0 - smoothstep(0.008, 0.25, vBedDepth);
    float foam = (1.0 - smoothstep(0.022, 0.082, abs(vBedDepth - 0.036))) *
      smoothstep(0.42, 1.3, ripple * 0.55 + crossRipple * 0.77) * detail;
    float riffle = pow(0.5 + 0.5 * sin(vRiver.y * 1.52 + across * 3.0), 8.0);
    vec3 bed = texture2D(uBed, vBedUv + vec2(ripple, crossRipple) * 0.009).rgb;
    vec3 color = mix(uDeep, uShallow * (0.52 + bed * 1.05), clamp(shore * 0.84 + pool * 0.16, 0.0, 1.0));
    color = mix(color, uReflection, 0.035 + pool * 0.08 + glint * (0.17 + 0.35 * riffle) + foam * 0.32);
    color = mix(color, uFog, 1.0 - exp(-0.00065 * vDepth * vDepth));
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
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

function Forest({ animate, onUnavailable }: { animate: boolean; onUnavailable: () => void }) {
  const { gl, camera, size, invalidate } = useThree();
  const forest = useMemo(() => makeForest(), []);
  const river = useMemo(() => makeRiver(), []);
  const images = useLoader(TextureLoader, texturePaths);
  const [grain, bark, stone, leaves] = useMemo(() => images.map((image, index) => {
    const texture = image.clone();
    texture.colorSpace = SRGBColorSpace;
    if (index < 3) texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    return texture;
  }), [gl, images]);
  const sun = useRef<DirectionalLight>(null);
  const water = useRef<ShaderMaterial>(null);
  const windTime = useRef({ value: 0 });
  const time = useRef(0);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uDeep: { value: new Color('#234b43') },
    uShallow: { value: new Color('#777c51') },
    uReflection: { value: new Color('#c0d6cd') },
    uFog: { value: new Color(fogColor) },
    uBed: { value: grain },
  }), [grain]);

  useEffect(() => {
    const narrow = size.width / size.height < 1.4;
    camera.lookAt(narrow ? -1.4 : -0.9, 1.15, -2.25);
    if (camera instanceof PerspectiveCamera) {
      const halfField = (narrow ? 57 : 46) * Math.PI / 360;
      camera.setFocalLength(camera.getFilmHeight() / (2 * Math.tan(halfField)));
    }
    invalidate();
  }, [camera, size.width, size.height, invalidate]);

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
    forest.terrain.dispose();
    forest.wood.dispose();
    forest.stones.dispose();
    forest.litter.dispose();
    forest.foliage.dispose();
    forest.markers.dispose();
    river.dispose();
    grain.dispose();
    bark.dispose();
    stone.dispose();
    leaves.dispose();
  }, [forest, river, grain, bark, stone, leaves]);

  useEffect(() => {
    if (!animate) return;
    // The scene is fixed, so an ambient 30 fps is enough for small changes.
    const timer = window.setInterval(invalidate, 1000 / 30);
    return () => window.clearInterval(timer);
  }, [animate, invalidate]);

  // Let the camera draw the textured casters before the first shadow pass.
  // Shadow-first initialization can leave only their shadows visible in Edge.
  function cacheForestShadows() {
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
    if (water.current) water.current.uniforms.uTime.value = seconds;
    if (sun.current) sun.current.intensity = 2.5 + Math.sin(seconds * 0.28) * 0.06;
  });

  return (
    <>
      <color attach="background" args={[fogColor]} />
      <fogExp2 attach="fog" args={[fogColor, 0.0255]} />
      <hemisphereLight args={['#e3efd8', '#8d6548', 1.85]} />
      <directionalLight position={[8, 6, 9]} color="#e2e9cd" intensity={0.62} />
      <directionalLight
        ref={sun}
        position={[-7, 15, -4]}
        color="#ffdf9f"
        intensity={2.5}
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
      <mesh geometry={forest.terrain} receiveShadow>
        <meshStandardMaterial map={grain} vertexColors roughness={1} />
      </mesh>
      <mesh geometry={forest.wood} castShadow receiveShadow>
        <meshStandardMaterial map={bark} vertexColors roughness={0.96} />
      </mesh>
      <mesh geometry={forest.stones} castShadow receiveShadow>
        <meshStandardMaterial map={stone} vertexColors roughness={0.98} />
      </mesh>
      <mesh geometry={forest.markers} receiveShadow>
        <meshStandardMaterial vertexColors side={DoubleSide} roughness={0.88} />
      </mesh>
      <mesh geometry={forest.litter} receiveShadow>
        <meshStandardMaterial map={leaves} alphaTest={0.4} vertexColors side={DoubleSide} roughness={1} />
      </mesh>
      <mesh geometry={forest.foliage} castShadow receiveShadow onAfterRender={cacheForestShadows}>
        <meshStandardMaterial map={leaves} alphaTest={0.42} vertexColors side={DoubleSide} roughness={0.87} onBeforeCompile={(shader) => {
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
      <mesh geometry={river}>
        <shaderMaterial ref={water} uniforms={uniforms} vertexShader={waterVertex} fragmentShader={waterFragment} />
      </mesh>
    </>
  );
}

export function NestA3DPrototype({ onUnavailable }: { onUnavailable: () => void }) {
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
        camera={{ position: [7.3, 5.8, 13.8], fov: 46, near: 0.2, far: 85 }}
        shadows="percentage"
        gl={{ powerPreference: 'default', antialias: true }}
      >
        <Forest animate={animate} onUnavailable={onUnavailable} />
      </Canvas>
    </div>
  );
}
