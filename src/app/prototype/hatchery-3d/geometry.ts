import { BufferGeometry, Color, Float32BufferAttribute, MathUtils, PlaneGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeCoast, terrainHeight } from '@/components/habitat/nest-a-3d/geometry';

export const beds = [-1.48, 1.48];
const mounds = [[-.23,-1.13,.60],[.43,-.09,.57],[.16,1.08,.58]];
const { sin, cos, abs, exp } = Math;
const smooth = MathUtils.smoothstep;

// Sand in the trays is a continuous displaced surface, including the filled nests.
function sandBed(variation: number) {
  const g = new PlaneGeometry(2.31, 3.85, 88, 140).rotateX(-Math.PI/2);
  const { position: p, uv } = g.attributes;
  const colors = [];
  for (let i=0; i<p.count; i++) {
    const x=p.getX(i), z=p.getZ(i);
    const edge = Math.min(1.155-abs(x),1.925-abs(z));
    let height=.307+.013*sin(x*7+z*2)+.012*cos(z*9-x*5)+.006*sin(z*29+x*23);
    let shade=.69+.31*smooth(edge,0,.22);
    for (const [cx,cz,r] of mounds) {
      const dx=x-cx, dz=z-cz;
      const d=Math.hypot(dx*.93,dz)/r+.043*sin(x*17+z*9)+.027*cos(z*21);
      const rim=exp(-36*(d-1)**2);
      const fill=1-smooth(d,.04,1.18);
      height+=.31*fill-.035*rim;
      shade+=.115*fill-.27*rim+fill*(.42*dx-.85*dz);
    }
    p.setY(i,height);
    colors.push(shade,shade*.94,shade*.8);
    uv.setXY(i,x*.86+variation*.33,z*.86);
  }
  g.setAttribute('color',new Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  return g;
}

export function clearing() {
  const { terrain, foliage, stones, wood, flowers, hills, litter } = makeCoast();
  hills.dispose();
  // Level just the managed parcel, preserving the undulating jungle edge.
  for (const geom of [terrain,stones,litter]) {
    const {position:p,color} = geom.attributes;
    for (let i=0; i<p.count; i++) {
      const x=p.getX(i), z=p.getZ(i);
      const edge = smooth(Math.max(abs(x)-3.85,abs(z)-3.3),0,1.5);
      if (geom !== terrain) {
        p.setY(i,p.getY(i)-(1-edge)*.55);
        continue;
      }
      p.setY(i,MathUtils.lerp(-.03+.014*sin(x*4+z*3),p.getY(i),edge));
      const gap = Math.max(abs(abs(x)-1.48)-1.24,abs(z)-2);
      const shade = (.42+.58*smooth(gap,0,.37))*(.87+.07*sin(x*6+sin(3*z))+.06*sin(z*12-x*7));
      color.setXYZ(i,MathUtils.lerp(.54*shade,color.getX(i),edge),
        MathUtils.lerp(.44*shade,color.getY(i),edge),MathUtils.lerp(.34*shade,color.getZ(i),edge));
    }
  }
  terrain.computeVertexNormals();
  const shrubs = forestEdge();
  const canopy = mergeGeometries([foliage, shrubs]);
  foliage.dispose();
  shrubs.dispose();
  return { terrain, foliage: canopy, stones, wood, flowers, litter, left:sandBed(1), right:sandBed(-1) };
}

// Batch the beveled carpentry into a single mesh. Project grain along each member.
export function carpentry() {
  const parts: BufferGeometry[] = [];
  function plank(x:number,y:number,z:number,w:number,h:number,d:number,
    tint='#be9d7d', roll=0, pitch=0) {
    const g = new RoundedBoxGeometry(w,h,d,1,Math.min(.012,w*.12,h*.12,d*.12));
    const { position:p, uv } = g.attributes;
    const tintColor = new Color(tint).multiplyScalar(.94+.06*sin(parts.length*61));
    const colors=[];
    for(let i=0;i<p.count;i++){
      const a=p.getX(i), b=p.getY(i), c=p.getZ(i);
      const along=w>=h && w>=d ? a : h>=d ? b : c;
      uv.setXY(i,along*.41+parts.length*.17,(a+b+c-along)*.7+parts.length*.143);
      colors.push(tintColor.r,tintColor.g,tintColor.b);
    }
    g.setAttribute('color',new Float32BufferAttribute(colors,3));
    g.rotateX(pitch).rotateZ(roll).translate(x,y,z);
    parts.push(g);
  }
  for(const x of beds) {
    for(const sign of [-1,1]) {
      for(const y of [.076,.262]) {
        plank(x,y,sign*1.964,2.48,.18,.088,'#dbba95');
        plank(x+sign*1.193,y,0,.088,.18,3.84,'#cfb397');
      }
      plank(x+sign*1.19,.37,0,.13,.046,4,'#f9d7aa');
      for(const z of [-2,0,2]) plank(x+sign*1.19,.2,z,.128,.48,.124,'#a68764');
    }
  }
  // Open fencing with continuous timber kickboards and lapped corner posts.
  for(const x of [-3.54,3.54]){
    for(const z of [-2.87,-.07,2.73]) plank(x,.86,z,.16,1.9,.16);
    for(const y of [.12,1.66]) plank(x,y,-.07,.118,y<1?.26:.095,5.84);
  }
  for(const x of [-1.18,1.18]) plank(x,.86,-2.87,.16,1.9,.16);
  for(const y of [.12,1.66]) plank(0,y,-2.87,7.3,y<1?.26:.095,.11);
  // Short returns at either side of the ranger access aisle.
  for (const sign of [-1,1]) {
    plank(sign*2.53,.09,2.73,2.04,.21,.1);
    plank(sign*2.53,.56,2.73,2.04,.07,.102);
    plank(sign*1.53,.28,2.73,.12,.72,.12);
  }
  // Two framed mesh gate leaves meet at the central latch.
  for (const sign of [-1,1]) {
    for (const y of [.09,.56]) plank(sign*.724,y,2.73,1.414,.067,.077,'#d3b483');
    for (const x of [.053,1.4]) plank(sign*x,.325,2.73,.07,.41,.073,'#b89369');
  }
  // Covered work aisle with exposed pegged trusses and overlapping roof courses.
  for(const z of [-5.55,-2.35,.85,3.95]){
    for(const x of [-5.9,-3.65]){
      plank(x,1.55,z,.23,3.56,.23);
      for(const s of [-1,1]) plank(x,2.83,z+s*.37,.119,.132,1.09,'#ad9075',0,-s*.71);
    }
    plank(-4.77,3.26,z,2.98,.18,.18);
    for(const side of [-1,1]){
      plank(-4.77+side*.84,3.63,z,2.02,.145,.16,'#d6b086',-side*.5);
      plank(-4.77+side*1.34,3.01,z,.91,.115,.14,'#d5ae8b',side*.83);
    }
  }
  for(const x of [-5.9,-4.77,-3.65]) plank(x,x===-4.77?4.07:3.19,-.8,.18,.19,10.6);
  for(const side of [-1,1]) for(let j=0;j<8;j++){
    for(let k=0;k<26;k++){
      plank(-4.77+side*(.114+j*.223),4.24-j*.131,-6.04+k*.411+.022*sin(j+8*k),
        .309,.056,.407,'#914c33',-side*.45);
    }
  }
  plank(-4.77,4.29,-.8,.17,.114,10.8,'#a8604c');
  for (const x of [-5.9,-3.65]) {
    for (const z of [-2.35,.85,3.95]) {
      plank(x,.14,z,.29,.38,.29,'#594b43');
      plank(x,2.41,z,.27,.056,.27,'#ebc595');
    }
  }
  // Ranger desk with slatted surface, apron, and stretcher.
  for(let i=0;i<6;i++) plank(-.26,.94,4.26+i*.155,2.85,.082,.15,'#e4c6a0');
  for(const x of [-1.47,.95]) for(const z of [4.33,4.96]) plank(x,.39,z,.116,1.08,.116);
  for(const z of [4.33,4.96]) plank(-.26,.8,z,2.72,.165,.079);
  for(const x of [-1.47,.95]) plank(x,.25,4.64,.09,.1,.76);
  plank(-.26,.26,4.64,2.48,.094,.074);
  for(let i=0;i<3;i++) plank(-4.52,.8,-1.2+i*.23,2.31,.08,.224);
  for(const x of [-5.5,-3.62]) for(const z of [-1.18,-.75]) plank(x,.38,z,.102,.8,.102);
  const result=mergeGeometries(parts);
  parts.forEach(p=>p.dispose());
  return result;
}

// A second layer of arched understory leaves breaks up the distant painted treeline.
function forestEdge() {
  const points:number[]=[], uv:number[]=[], tint:number[]=[], wind:number[]=[], index:number[]=[];
  const clumps=[
    [-3,-5,1.7],[-2.3,-4.6,.98],[-1.8,-5.8,2.3],[-1.1,-5.2,1.2],
    [-.55,-6.4,2.6],[.1,-5.6,1.6],[.9,-5.7,1.13],[1.3,-4.7,.66],
    [2.1,-5.9,1.65],[2.55,-5.1,1.1],[3.52,-5,1.7],[4,-3.8,1.45],
    [4,.23,1.43],[4.4,1.35,.95],[4.36,2.47,1.62],[-2.85,3.65,.94],
    [-2.59,4.48,1.25],[2.7,4.58,.78],[3.45,4.04,1.22],
  ];
  for (const [x,z,size] of clumps) {
    for(let j=0;j<26;j++) {
      const a=j*2.4+x, start=points.length/3;
      const r=size*(.54+.36*sin(j*8+x));
      const h=size*(.76+.31*cos(a*3));
      const tile=j%3;
      for(let k=0;k<=7;k++){
        const t=k/7;
        for (const side of [-1,1]) {
          const width=side*size*(.103+.044*sin(a));
          points.push(x+r*cos(a)*t-sin(a)*width,
            terrainHeight(x,z)-.13+h*sin(t*2.17)-t*t*r*.14+width*cos(t*4+a)*.55,
            z+r*sin(a)*t+cos(a)*width);
          uv.push((tile%2)*.5+.25+side*.24,(1-Math.floor(tile/2))*.5+.01+t*.48);
          const light=.46+t*.44+.15*cos(a);
          tint.push(.87*light,light,.68*light);
          wind.push(t*t*size*.78,a);
        }
        const i=start+2*k;
        if (k) index.push(i-2,i,i-1,i-1,i,i+1);
      }
    }
  }
  const g=new BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position',new Float32BufferAttribute(points,3));
  g.setAttribute('uv',new Float32BufferAttribute(uv,2));
  g.setAttribute('color',new Float32BufferAttribute(tint,3));
  g.setAttribute('leafWind',new Float32BufferAttribute(wind,2));
  g.computeVertexNormals();
  return g;
}
