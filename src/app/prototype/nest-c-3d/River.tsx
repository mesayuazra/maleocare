'use client';

import { cacheGeometry, supportsWebGL } from '@/components/habitat/sceneResources';

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DoubleSide, PerspectiveCamera, RepeatWrapping, SRGBColorSpace, TextureLoader, type DirectionalLight, type ShaderMaterial } from 'three';
import { Clearing } from './Clearing';
import { riverBank, vertex, water } from './bank';

type Props = { cameraRig?: React.ReactNode; ready: () => void; fail: () => void };
const files = ['sand','stone','bark','leaves'].map(n => '/assets/zones/nest-a-3d/'+n+'.webp')
  .concat('/assets/zones/nest-a/background.png');
const loadBank = cacheGeometry(riverBank);
if (typeof window !== 'undefined') {
  useLoader.preload(TextureLoader, files);
  useLoader.preload(TextureLoader, '/assets/zones/nest-a/maleo-idle.png');
}

function Bend({ ready, fail }: Props) {
  const { camera, size, gl, invalidate } = useThree();
  const originals = useLoader(TextureLoader,files);
  const bank = useMemo(() => loadBank(), []);
  const textures = useMemo(() => originals.map((image,i) => {
    const t = image.clone();
    t.colorSpace = SRGBColorSpace;
    if (i < 3) t.wrapS = t.wrapT = RepeatWrapping;
    if (i === 4) {
      // Only the upper forest across the river, excluding the camera on the right.
      t.offset.set(0,.54);
      t.repeat.set(.81,.46);
    }
    t.anisotropy = Math.min(4,gl.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
    return t;
  }),[originals,gl]);
  const [sand,stone,bark,leaves,forest] = textures;
  const uniforms = useMemo(() => ({
    seconds: { value: 0 }, grain: { value: sand }, canopy: { value: forest },
  }),[sand,forest]);
  const sun = useRef<DirectionalLight>(null);
  const river = useRef<ShaderMaterial>(null);
  const active = useRef(false);
  const shown = useRef(false);
  useLayoutEffect(() => {
    const aspect = size.width/size.height;
    const portrait = aspect < 1;
    camera.position.set(portrait ? 2.2 : 4.2, portrait ? 7.4 : 5.35, portrait ? 11 : 10.2);
    camera.lookAt(0,portrait ? .1 : .6,-.9);
    if (camera instanceof PerspectiveCamera) {
      const fov = portrait ? 77 : Math.max(40,Math.min(58,78/aspect));
      camera.setFocalLength(camera.getFilmHeight() / (2*Math.tan(fov*Math.PI/360)));
      camera.updateProjectionMatrix();
    }
    invalidate();
  },[size,camera,invalidate]);
  useEffect(() => () => {
    textures.forEach(t => t.dispose());
    Object.values(bank).forEach(g => g.dispose());
  },[textures,bank]);
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (e: Event) => { e.preventDefault(); fail(); };
    canvas.addEventListener('webglcontextlost',lost);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    const update = () => {
      window.clearInterval(timer);
      active.current = !reduce.matches && !document.hidden;
      if (active.current) timer = window.setInterval(invalidate,1000/30);
      invalidate();
    };
    update();
    reduce.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);
    return () => {
      window.clearInterval(timer);
      canvas.removeEventListener('webglcontextlost',lost);
      reduce.removeEventListener('change',update);
      document.removeEventListener('visibilitychange',update);
    };
  },[gl,fail,invalidate]);
  useFrame((_,delta) => {
    if (!active.current) return;
    Object.assign(uniforms.seconds, {value: uniforms.seconds.value + Math.min(delta,.12)});
    // Fiber copies the uniform descriptors, so advance the water material itself.
    if (river.current) river.current.uniforms.seconds.value = uniforms.seconds.value * .65;
    if (sun.current) sun.current.intensity = 3.48+.09*Math.sin(uniforms.seconds.value*.36);
  });
  // Prime the textured geometry before caching shadows, as in the coastal renderer.
  function prime() {
    const light = sun.current;
    if (!light || shown.current) return;
    if (!light.castShadow) {
      light.castShadow = true;
      light.shadow.needsUpdate = true;
      invalidate();
    } else {
      shown.current = true;
      ready();
    }
  }
  return <>
    <color attach="background" args={['#c2daba']} />
    <fogExp2 attach="fog" args={['#c7dfc8',.019]} />
    <hemisphereLight args={['#e2f2ff','#ad845d',2.15]} />
    <directionalLight position={[8,6,9]} color="#e2e9cd" intensity={.55} />
    <directionalLight ref={sun} position={[-5,14,-7]} color="#fff0c9" intensity={3.48}
      shadow-mapSize={[1536,1536]} shadow-camera-left={-13} shadow-camera-right={13}
      shadow-camera-top={13} shadow-camera-bottom={-13} shadow-camera-far={48}
      shadow-normalBias={.034} shadow-radius={2.6} shadow-autoUpdate={false} />
    <group position={[2.73,.05,1.45]} rotation={[.08,.12,-.14]}>
      <mesh castShadow>
        <cylinderGeometry args={[.033,.043,.63,7]} />
        <meshStandardMaterial map={bark} color="#d8b989" />
      </mesh>
      <mesh position={[0,.22,0]} castShadow>
        <cylinderGeometry args={[.038,.039,.067,9]} />
        <meshStandardMaterial color="#e6ae44" roughness={1} />
      </mesh>
      <mesh position={[.111,.21,0]} rotation={[0,.2,-.16]} castShadow>
        <boxGeometry args={[.18,.046,.009]} />
        <meshStandardMaterial color="#f8c761" />
      </mesh>
    </group>
    <Clearing ground={bank.terrain} sand={sand} clock={uniforms.seconds} />
    <mesh geometry={bank.wood} castShadow receiveShadow>
      <meshStandardMaterial map={bark} bumpMap={bark} bumpScale={.045} vertexColors roughness={.96}/>
    </mesh>
    <mesh geometry={bank.stones} castShadow receiveShadow>
      <meshStandardMaterial map={stone} bumpMap={stone} bumpScale={.055} vertexColors roughness={.98}/>
    </mesh>
    <mesh geometry={bank.flowers}><meshStandardMaterial vertexColors side={DoubleSide}/></mesh>
    <mesh geometry={bank.litter} receiveShadow>
      <meshStandardMaterial map={leaves} alphaTest={.4} vertexColors side={DoubleSide} roughness={1}/>
    </mesh>
    <mesh geometry={bank.foliage} castShadow receiveShadow onAfterRender={prime}>
      <meshStandardMaterial map={leaves} vertexColors alphaTest={.42} side={DoubleSide} roughness={.87}
        onBeforeCompile={s => {
          s.uniforms.seconds = uniforms.seconds;
          s.vertexShader = 'uniform float seconds; attribute vec2 leafWind;\n' + s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            float phase = leafWind.y;
            transformed += vec3(.085,.036,.058)*leafWind.x*sin(seconds*(.78+.14*sin(phase))+phase);
          `);
          s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',`
            outgoingLight += diffuseColor.rgb * vec3(.24,.27,.13);
            #include <opaque_fragment>
          `);
        }} />
    </mesh>
    <mesh position={[0,-.34,-5]} rotation={[-Math.PI/2,0,0]}>
      <planeGeometry args={[48,26]} />
      <shaderMaterial ref={river} uniforms={uniforms} vertexShader={vertex} fragmentShader={water} />
    </mesh>
    <mesh position={[-6,7,-11]}>
      <planeGeometry args={[55,16]} />
      <meshBasicMaterial map={forest} />
    </mesh>
  </>;
}

export default function River(props: Props) {
  const [supported] = useState(supportsWebGL);
  useEffect(() => { if (!supported) props.fail(); },[supported,props]);
  if (!supported) return null;
  return <Canvas frameloop="demand" dpr={[1,1.35]} shadows="percentage"
    gl={{ antialias:true }} camera={{ near:.2, far:100 }} onCreated={({gl}) => { gl.debug.onShaderError = props.fail; }}>
    <Bend {...props} />
    {props.cameraRig}
  </Canvas>;
}
