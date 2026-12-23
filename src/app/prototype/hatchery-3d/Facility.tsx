'use client';

import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DoubleSide, PerspectiveCamera, RepeatWrapping, SRGBColorSpace, TextureLoader, type DirectionalLight } from 'three';
import { carpentry, clearing, beds } from './geometry';
import { Equipment } from './Equipment';
import { cacheGeometry, supportsWebGL } from '@/components/habitat/sceneResources';

type Props = { cameraRig?: React.ReactNode; ready: () => void; fail: () => void; cameraPreview?: boolean };
const assets = ['sand','stone','bark','leaves'].map(name => '/assets/zones/nest-a-3d/'+name+'.webp')
  .concat('/assets/zones/hatchery/teak.webp','/assets/zones/nest-a/background.png');
const loadShelter = cacheGeometry(() => ({ ...clearing(), structure: carpentry() }));
if (typeof window !== 'undefined') useLoader.preload(TextureLoader, assets);

function Shelter({ready,fail,cameraPreview}:Props) {
  const { camera, size, gl, invalidate } = useThree();
  const originals = useLoader(TextureLoader,assets);
  const meshes = useMemo(() => loadShelter(), []);
  const textures = useMemo(()=>originals.map((source,i)=>{
    const t=source.clone();
    t.colorSpace=SRGBColorSpace;
    if(i!==3 && i!==5) t.wrapS=t.wrapT=RepeatWrapping;
    if(i===5){
      t.offset.set(0,.56);
      t.repeat.set(.8,.44);
    }
    t.anisotropy=Math.min(4,gl.capabilities.getMaxAnisotropy());
    t.needsUpdate=true;
    return t;
  }),[originals,gl]);
  const [sand,stone,bark,leaves,teak,forest]=textures;
  const sun=useRef<DirectionalLight>(null);
  const wind=useRef({value:0});
  const active=useRef(false);
  const shown=useRef(false);
  useLayoutEffect(()=>{
    const aspect=size.width/size.height;
    const portrait=aspect<1;
    camera.position.set(portrait?1.45:3.85,portrait?6.3:4.35,portrait?9.5:8.6);
    camera.lookAt(0,portrait ? .58 : .88,0);
    if(camera instanceof PerspectiveCamera){
      const fov=portrait?Math.min(88,Math.max(60,37/aspect)):Math.max(31,Math.min(55,67/aspect));
      camera.setFocalLength(camera.getFilmHeight()/(2*Math.tan(fov*Math.PI/360)));
    }
    invalidate();
  },[camera,size,invalidate]);
  useEffect(()=>()=> {
    Object.values(meshes).forEach(g=>g.dispose());
    textures.forEach(t=>t.dispose());
  },[meshes,textures]);
  useEffect(()=>{
    const canvas=gl.domElement;
    const lost=(event:Event)=>{event.preventDefault();fail();};
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let timer:number|undefined;
    const update=()=>{
      window.clearInterval(timer);
      active.current=!document.hidden && !reduce.matches;
      if(active.current) timer=window.setInterval(invalidate,1000/30);
      invalidate();
    };
    canvas.addEventListener('webglcontextlost',lost);
    reduce.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);
    update();
    return ()=>{
      canvas.removeEventListener('webglcontextlost',lost);
      reduce.removeEventListener('change',update);
      document.removeEventListener('visibilitychange',update);
      window.clearInterval(timer);
    };
  },[fail,gl,invalidate]);
  useFrame((_,dt)=>{
    if(!active.current) return;
    wind.current.value+=Math.min(dt,.1);
    if(sun.current) sun.current.intensity=3.45+.085*Math.sin(wind.current.value*.35);
  });
  // Prime textured geometry before the cached shadow pass, as in Zones A and C.
  function prime(){
    const light=sun.current;
    if(!light||shown.current) return;
    if(!light.castShadow){
      light.castShadow=true;
      light.shadow.needsUpdate=true;
      invalidate();
    } else {
      shown.current=true;
      ready();
    }
  }
  return <>
    <color attach="background" args={['#c9dfc7']}/>
    <fogExp2 attach="fog" args={['#d3e8c7',.018]}/>
    <hemisphereLight args={['#e2f2ff','#ad845d',2.12]}/>
    <directionalLight position={[8,6,9]} color="#e2e9cd" intensity={.55}/>
    <directionalLight ref={sun} position={[6,11,-6]} color="#fff0c9" intensity={3.45}
      shadow-mapSize={[1536,1536]} shadow-camera-left={-8} shadow-camera-right={8}
      shadow-camera-top={8} shadow-camera-bottom={-8} shadow-camera-far={40}
      shadow-normalBias={.018} shadow-radius={2.3} shadow-autoUpdate={false}/>
    <mesh geometry={meshes.structure} receiveShadow castShadow>
      <meshStandardMaterial map={teak} bumpMap={teak} bumpScale={.025} color="#dfebed" vertexColors roughness={.91}/>
    </mesh>
    <Equipment wood={teak} cameraPreview={cameraPreview}/>
    <mesh geometry={meshes.terrain} receiveShadow>
      <meshStandardMaterial map={sand} vertexColors roughness={1}/>
    </mesh>
    {beds.map((x,i)=><mesh key={x} geometry={i?meshes.right:meshes.left} position={[x,0,0]} receiveShadow castShadow>
      <meshStandardMaterial map={sand} bumpMap={sand} bumpScale={.023} vertexColors roughness={1}
        onBeforeCompile={s=>{
          s.uniforms.breeze=wind.current;
          s.vertexShader='varying vec2 bedXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbedXZ = (modelMatrix*vec4(position,1.)).xz;');
          s.fragmentShader='varying vec2 bedXZ; uniform float breeze;\n'+s.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            vec2 p = bedXZ + vec2(.068,.035)*sin(breeze*.62+bedXZ.x);
            float leaf = sin(p.x*5.+sin(p.y*5.))+sin(p.y*9.+cos(p.x*6.))+cos(p.x*11.-p.y*7.);
            diffuseColor.rgb *= 1.-.24*smoothstep(.35,2.1,leaf)*smoothstep(.3,2.4,length(p));
          `);
        }}/>
    </mesh>)}
    <mesh geometry={meshes.wood} receiveShadow castShadow>
      <meshStandardMaterial map={bark} bumpMap={bark} bumpScale={.045} vertexColors roughness={.96}/>
    </mesh>
    <mesh geometry={meshes.stones} receiveShadow castShadow>
      <meshStandardMaterial map={stone} bumpMap={stone} bumpScale={.055} vertexColors roughness={.98}/>
    </mesh>
    <mesh geometry={meshes.litter} receiveShadow>
      <meshStandardMaterial map={leaves} alphaTest={.4} vertexColors side={DoubleSide}/>
    </mesh>
    <mesh geometry={meshes.flowers}><meshStandardMaterial vertexColors side={DoubleSide}/></mesh>
    <mesh geometry={meshes.foliage} castShadow receiveShadow onAfterRender={prime}>
      <meshStandardMaterial map={leaves} vertexColors alphaTest={.42} side={DoubleSide} roughness={.87}
        onBeforeCompile={s=>{
          s.uniforms.breeze=wind.current;
          s.vertexShader='uniform float breeze; attribute vec2 leafWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            float angle=leafWind.y;
            transformed+=vec3(.09,.04,.055)*leafWind.x*sin(breeze*(.76+.14*sin(angle))+angle);
          `);
          s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
            outgoingLight+=diffuseColor.rgb*vec3(.24,.27,.13);
            #include <opaque_fragment>
          `);
        }}/>
    </mesh>
    <mesh position={[-5,6,-10]}>
      <planeGeometry args={[56,16]}/><meshBasicMaterial map={forest}/>
    </mesh>
  </>;
}

export default function Facility(props:Props) {
  const [supported] = useState(supportsWebGL);
  const { fail }=props;
  useEffect(()=>{ if(!supported) fail(); },[supported,fail]);
  if(!supported) return null;
  return <Canvas frameloop="demand" dpr={[1,1.35]} shadows="percentage" gl={{antialias:true}}
    camera={{near:.15,far:100}} onCreated={({gl})=>{gl.debug.onShaderError=fail;}}>
    <Shelter {...props}/>
    {props.cameraRig}
  </Canvas>;
}
