import { useEffect, useMemo } from 'react';
import { CanvasTexture, DoubleSide, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { beds } from './geometry';

function paint(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  draw(canvas.getContext('2d')!);
  const t = new CanvasTexture(canvas);
  t.colorSpace=SRGBColorSpace;
  t.anisotropy=4;
  return t;
}

function enamel(id: number) {
  return paint(512,172,c=>{
    c.fillStyle='#194842';
    c.fillRect(0,0,512,172);
    c.strokeStyle='#d9bd77';
    c.lineWidth=4;
    c.strokeRect(9,9,494,154);
    c.textAlign='center';
    c.fillStyle='#fff1c6';
    c.font='bold 94px Georgia';
    c.fillText('INC-0'+id,256,119);
    for(let i=0;i<1700;i++){
      c.fillStyle=i%2?'#ffdda31c':'#19241f30';
      c.fillRect((i*73.7)%512,(i*31.437)%172,1+i%7,1);
    }
  });
}

function notebook(){
  return paint(512,320,c=>{
    c.fillStyle='#fff0c9';
    c.fillRect(0,0,512,320);
    for (const x of [23,282]){
      c.fillStyle='#355954';
      c.font='bold 16px Georgia';
      c.fillText(x===23?'MaleoCare':'Catatan Lapangan',x,36);
      for(let i=0;i<11;i++){
        c.fillStyle='#6f988977';
        c.fillRect(x,55+i*22,203,1);
        if(i>6 || (x===23 && i>3)) continue;
        c.beginPath();
        for(let n=0;n<110+i*10;n++){
          if(n%33===0)c.moveTo(x+n,69+i*22);
          else c.lineTo(x+n,69+i*22+Math.sin(n*.95)*Math.sin(n*7+i)*5);
        }
        c.strokeStyle='#48453299';
        c.stroke();
      }
    }
    c.fillStyle='#895b3455';
    c.fillRect(254,0,5,320);
  });
}

function screen() {
  const t=paint(512,512,c=>{
    c.strokeStyle='#34453b';
    c.lineWidth=3.8;
    for(let i=0;i<=8;i++){
      c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,512);c.stroke();
      c.beginPath();c.moveTo(0,i*64);c.lineTo(512,i*64);c.stroke();
    }
  });
  t.wrapS=t.wrapT=RepeatWrapping;
  t.repeat.set(7,2);
  return t;
}

// Tenths keep every simulated step exact, including at the limits.
const soilProfiles = [
  { initial: 334, min: 332, max: 335, period: 9700 },
  { initial: 333, min: 331, max: 335, period: 13200 },
];

function drawSoilTemperature(display: CanvasTexture, value: number) {
  const ctx = display.image.getContext("2d")!;
  ctx.fillStyle = '#bcc4a7';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#263229';
  ctx.font = '202px Arial';
  ctx.fillText((value / 10).toFixed(1), 14, 200, 358);
  ctx.font = '108px Arial';
  ctx.fillText('°C', 379, 136, 122);
  display.needsUpdate = true;
}

function SoilDisplay({ index }: { index: number }) {
  const invalidate = useThree(state => state.invalidate);
  const display = useMemo(() => paint(512, 256, () => {}), []);

  useEffect(() => {
    const { initial, min, max, period } = soilProfiles[index];
    let value = initial;
    function draw() {
      drawSoilTemperature(display, value);
      invalidate();
    }
    draw();
    const timer = window.setInterval(() => {
      const rising = value === min || (value < max && Math.random() < .5);
      value += rising ? 1 : -1;
      draw();
    }, period);
    return () => {
      window.clearInterval(timer);
      display.dispose();
    };
  }, [display, index, invalidate]);

  return <group position={[0,.038,.058]}>
    <RoundedBox args={[.3,.16,.014]} radius={.006}>
      <meshStandardMaterial color="#51584b" roughness={.8}/>
    </RoundedBox>
    <mesh position={[0,0,.008]}>
      <planeGeometry args={[.28,.14]}/>
      <meshBasicMaterial map={display} toneMapped={false} fog={false}/>
    </mesh>
  </group>;
}

function Sensor({ index, cameraPreview }: { index: number; cameraPreview?: boolean }) {
  return <group position={[.88,0,-1.24]} rotation={[0,.28,0]}>
    <mesh position={[0,.68,0]} castShadow>
      <cylinderGeometry args={[.022,.024,.84,12]}/>
      <meshStandardMaterial color="#595e50" metalness={.38}/>
    </mesh>
    {[0,1,2,3,4].map(i=><mesh key={i} position={[0,.68+i*.036,0]} castShadow>
      <cylinderGeometry args={[.065,.091,.03,16]}/><meshStandardMaterial color="#eae5cb"/>
    </mesh>)}
    {/* Keep the integrated LCD legible in the 150-185px camera feed. */}
    <group position={[0,1.04,0]} scale={cameraPreview ? [2.35,1.65,1] : 1}>
      <RoundedBox args={[.334,.296,.115]} radius={.023} castShadow>
        <meshStandardMaterial color="#e3dfc2" roughness={.75}/>
      </RoundedBox>
      <SoilDisplay index={index}/>
      {[0,1,2].map(i=><mesh key={i} position={[0,-.11+i*.021,.058]}>
        <boxGeometry args={[.138,.007,.009]}/><meshStandardMaterial color="#555949"/>
      </mesh>)}
    </group>
  </group>;
}

export function Equipment({ wood, cameraPreview }: { wood: Texture; cameraPreview?: boolean }) {
  const maps = useMemo(()=>[screen(),enamel(1),enamel(2),notebook()],[]);
  useEffect(()=>()=>maps.forEach(t=>t.dispose()),[maps]);
  return <>
    {[-1,0,1].map(side=><mesh key={side} position={[side*3.54,.93,side?-.07:-2.87]} rotation={[0,side*Math.PI/2,0]}>
      <planeGeometry args={[side?5.6:7.08,1.39]}/>
      <meshStandardMaterial map={maps[0]} side={DoubleSide} transparent depthWrite={false} opacity={.67}/>
    </mesh>)}
    {[-1,1].map(side=><mesh key={side} position={[side*2.53,.36,2.73]}>
      <planeGeometry args={[2,.37]}/>
      <meshStandardMaterial map={maps[0]} side={DoubleSide} transparent depthWrite={false} opacity={.38}/>
    </mesh>)}
    <mesh position={[0,.325,2.73]}>
      <planeGeometry args={[2.8,.42]}/>
      <meshStandardMaterial map={maps[0]} side={DoubleSide} transparent depthWrite={false} opacity={.45}/>
    </mesh>
    <group position={[0,.56,2.78]}>
      <mesh castShadow>
        <boxGeometry args={[.28,.044,.023]}/>
        <meshStandardMaterial color="#3d413c" metalness={.44}/>
      </mesh>
      {[-1,1].map(sign=><group key={sign}>
        <mesh position={[sign*.09,0,.012]}>
          <boxGeometry args={[.031,.078,.028]}/><meshStandardMaterial color="#b08c49" metalness={.46}/>
        </mesh>
        {[0,-.47].map(y=><mesh key={y} position={[sign*1.465,y,0]}>
          <boxGeometry args={[.265,.047,.031]}/><meshStandardMaterial color="#41463b" metalness={.35}/>
        </mesh>)}
      </group>)}
    </group>
    {[-3.54,-1.18,1.18,3.54].map(x=><group key={x} position={[x,1.66,-2.87]}>
      <mesh position={[0,.144,0]} castShadow>
        <boxGeometry args={[.184,.042,.184]}/><meshStandardMaterial color="#475345" roughness={.85}/>
      </mesh>
      <mesh position={[0,0,.081]}><sphereGeometry args={[.022,8,6]}/><meshStandardMaterial color="#564b39"/></mesh>
    </group>)}
    {[-2.35,.85,3.95].map(z=><group key={z} position={[-3.65,2.5,z]}>
      {[0,1,2,3,4].map(j=><mesh key={j} position={[0,j*.021,0]} rotation={[Math.PI/2,0,Math.PI/4]} castShadow>
        <torusGeometry args={[.17,.012,6,4]}/><meshStandardMaterial color="#b9a174" roughness={1}/>
      </mesh>)}
    </group>)}
    {beds.map((x,i)=><group key={x} position={[x,0,0]}>
      <group position={[-.765,0,1.42]} rotation={[0,.29,0]}>
        <RoundedBox args={[.081,.81,.085]} radius={.009} position={[0,.635,0]} castShadow>
          <meshStandardMaterial map={wood}/>
        </RoundedBox>
        <group position={[0,.95,.05]} rotation={[-.24,0,0]}>
          <RoundedBox args={[.875,.321,.061]} radius={.016} castShadow>
            <meshStandardMaterial map={wood} color="#ebc99e"/>
          </RoundedBox>
          <mesh position={[0,0,.032]}>
            <planeGeometry args={[.82,.275]}/>
            <meshStandardMaterial map={maps[1+i]} roughness={.75}/>
          </mesh>
          {[-1,1].map(side=><mesh key={side} position={[side*.357,0,.032]}>
            <sphereGeometry args={[.014,8,6]}/><meshStandardMaterial color="#bf9e57" metalness={.44}/>
          </mesh>)}
        </group>
      </group>
      <Sensor index={i} cameraPreview={cameraPreview}/>
      {[-1,1].map(side=><group key={side} position={[side*1.19,0,2.07]}>
        {[.07,.26].map(y=><mesh key={y} position={[0,y,0]}>
          <sphereGeometry args={[.018,8,6]}/><meshStandardMaterial color="#604d3d"/>
        </mesh>)}
      </group>)}
    </group>)}
    <group position={[.34,1,4.64]} rotation={[0,.22,0]}>
      <RoundedBox args={[.97,.046,.61]} radius={.02} castShadow>
        <meshStandardMaterial color="#263a2c"/>
      </RoundedBox>
      <RoundedBox args={[.924,.031,.56]} position={[0,.03,0]} radius={.008} castShadow>
        <meshStandardMaterial color="#e2c598"/>
      </RoundedBox>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,.048,0]} receiveShadow>
        <planeGeometry args={[.924,.56]}/><meshStandardMaterial map={maps[3]}/>
      </mesh>
      <group position={[.25,.064,.06]} rotation={[0,-.53,Math.PI/2]}>
        <mesh castShadow><cylinderGeometry args={[.014,.014,.41,6]}/><meshStandardMaterial color="#d68626"/></mesh>
        <mesh position={[0,.232,0]}><coneGeometry args={[.015,.055,6]}/><meshStandardMaterial color="#54372b"/></mesh>
      </group>
    </group>
    <group position={[-.51,.982,4.46]}>
      <mesh position={[0,.25,0]} castShadow>
        <cylinderGeometry args={[.112,.115,.49,32]}/><meshStandardMaterial color="#315549" roughness={.64}/>
      </mesh>
      <mesh position={[0,.515,0]} castShadow>
        <cylinderGeometry args={[.095,.114,.055,32]}/><meshStandardMaterial color="#c4bb9f" metalness={.5}/>
      </mesh>
      <mesh position={[0,.585,0]} castShadow>
        <cylinderGeometry args={[.087,.091,.092,24]}/><meshStandardMaterial color="#252921"/>
      </mesh>
    </group>
  </>;
}
