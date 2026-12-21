import { MathUtils, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeCoast, terrainHeight } from '@/components/habitat/nest-a-3d/geometry';

// Signed distance across the bend. Preserve the sand heights on the walking path.
function crossStream(x: number, z: number) {
  return z + 6.4 - 0.51*x + 0.45*Math.sin(x*0.95) + 0.14*Math.sin(x*2.7+z);
}

export function riverBank() {
  const meshes = makeCoast();
  meshes.hills.dispose();
  const { terrain, wood, foliage, stones, litter, flowers } = meshes;
  const moundVertices: number[] = [];
  for (const geometry of [terrain, stones, foliage, wood, litter, flowers]) {
    const { position, color } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
      const d = crossStream(x,z);
      const bed = 1 - MathUtils.smoothstep(Math.abs(d), 1.75, 3.25);
      if (geometry === terrain) {
        const bank = MathUtils.smoothstep(-d,2.3,4.7);
        // Replace just the foreground scrape beside the inspection stake.
        // Undo its raised lip, hollow and baked shadow before laying back the sand.
        const dx = (x - 1.6) * .82, dz = z - 1.35;
        const r = Math.hypot(dx, dz);
        let surface = y;
        if (r < 1.85) {
          const rim = .21 * Math.exp(-11 * (r - .83) ** 2);
          const hollow = .30 * Math.exp(-4 * r * r);
          const radius = r + .04 * Math.sin(5 * dx + 3 * dz) + .025 * Math.sin(9 * dz);
          if (radius <= 1.08) moundVertices.push(i);
          const mound = .49 * (1 - MathUtils.smoothstep(radius, .08, 1.22));
          const seam = Math.exp(-36 * (radius - 1.08) ** 2);
          surface += hollow - rim + mound - .048 * seam;
          const shade = (1 + mound * (.14 - .55 * dz - .29 * dx) - .27 * seam) /
            ((1 - .42 * Math.exp(-2.8 * r * r)) * (1 + Math.min(0, y) * .28));
          color.setXYZ(i, color.getX(i)*shade, color.getY(i)*shade, color.getZ(i)*shade);
        }
        const base = Math.max(surface, -2 + bank * (2.7 + 0.23*Math.cos(x*2)));
        position.setY(i, MathUtils.lerp(base,-1.05+0.08*Math.sin(x*4+z),bed));
        const damp = Math.max(bed, bank);
        color.setXYZ(i,color.getX(i)*(1-.7*damp),color.getY(i)*(1-.47*damp),color.getZ(i)*(1-.61*damp));
      } else if (geometry === stones) {
        position.setY(i,y - bed*.94);
        if (y > .24) color.setXYZ(i,color.getX(i)*.75,color.getY(i)*1.08,color.getZ(i)*.75);
      } else if (geometry !== wood && y < 2.4) {
        position.setY(i,y - bed*2.4*(1-MathUtils.smoothstep(y,1.6,2.4)));
      }
    }
    if (geometry === terrain) geometry.computeVertexNormals();
  }
  terrain.userData.moundVertices = moundVertices;
  const reeds = undergrowth();
  const canopy = mergeGeometries([foliage,reeds]);
  foliage.dispose();
  reeds.dispose();
  return { terrain, wood, foliage: canopy, stones, litter, flowers };
}

// Irregular clumps follow the waterline, with low blades on the near shore.
function undergrowth() {
  const points: number[] = [], uv: number[] = [], colors: number[] = [];
  const wind: number[] = [], indices: number[] = [];
  for (let n = 0; n < 158; n++) {
    const near = n > 126;
    const x = -6 + (n*0.973 % 13);
    if (near && (x < -3 || (x > -1.7 && x < 3))) continue;
    const z = -6.4+.51*x-.45*Math.sin(.95*x)+(near ? 2.74 : -3.54-.65*Math.cos(n));
    const d = crossStream(x,z);
    const base = Math.max(terrainHeight(x,z),-2+MathUtils.smoothstep(-d,2.3,4.7)*(2.7+.23*Math.cos(x*2)));
    const y = MathUtils.lerp(-1.05,base,MathUtils.smoothstep(Math.abs(d),1.75,3.25))-.1;
    const span = (near ? .36 : 1.18)*(.78+.29*Math.sin(x*3)+.22*Math.cos(n*.31));
    for (let j = 0; j < 13; j++) {
      const angle = n+2.4*j;
      const length = span*(.64+.32*Math.sin(angle*2.1));
      const dx = Math.cos(angle), dz = Math.sin(angle);
      const offset = points.length/3;
      for (let k = 0; k <= 5; k++) {
        const t = k/5;
        for (const side of [-1,1]) {
          const w = side*length*.18;
          points.push(x+dx*t*length+w*dz,y+length*Math.sin(2.25*t)*1.13,z+dz*t*length-w*dx);
          uv.push(.25+side*.239,.51+.48*t);
          wind.push(t*t*span*.6,angle);
          colors.push(.32+.56*t,.45+.6*t,.24+.47*t);
        }
        const i = offset+2*k;
        if (k) indices.push(i-2,i-1,i,i,i-1,i+1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position',new Float32BufferAttribute(points,3));
  g.setAttribute('uv',new Float32BufferAttribute(uv,2));
  g.setAttribute('color',new Float32BufferAttribute(colors,3));
  g.setAttribute('leafWind',new Float32BufferAttribute(wind,2));
  g.computeVertexNormals();
  return g;
}

export const vertex = `
  varying vec3 world;
  void main(){
    world = (modelMatrix * vec4(position,1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
  }`;
export const water = `
  varying vec3 world;
  uniform float seconds;
  uniform sampler2D grain, canopy;
  void main(){
    vec2 p = world.xz;
    vec2 flow = vec2(p.x, p.y - .51*p.x);
    // Carry the reflections and broken ripple lines together along the bend.
    float lane = flow.y + .18*sin(p.x*.95);
    vec2 current = vec2(p.x - seconds*.46, lane);
    vec2 a = texture2D(grain,current*vec2(.22,.88)).rg;
    vec2 b = texture2D(grain,(current-vec2(seconds*.09,0.))*vec2(.24,1.04)+a*.15).gb;
    float wave = (a.r+b.r-1.5);
    vec2 uv = vec2(.37+p.x*.022,.72+sin(p.y*.45)*.09)+vec2(.02,.19)*wave;
    vec3 trees = texture2D(canopy,clamp(uv,vec2(.01,.54),vec2(.79,.97))).rgb;
    float stream = flow.y + 6.4 + .45*sin(p.x*.95)+.14*sin(p.x*2.7+p.y);
    float shallows = smoothstep(1.1,2.65,abs(stream)+wave*.35);
    vec3 base = mix(vec3(.018,.147,.135),vec3(.18,.24,.10),shallows);
    float sky = .5+.5*sin(current.x*1.52+lane*3.+wave*4.);
    vec3 surface = mix(base,trees,.38)+vec3(.044,.102,.13)*sky;
    float glints = smoothstep(.16,.38,wave)*sky;
    float crest = sin(lane*27.+current.x*3.2+sin(current.x*4.+lane*6.)+wave*.72);
    float breaks = sin(current.x*4.6+lane*9.) + sin(current.x*2.3-lane*13.);
    float ripples = smoothstep(.68,.99,crest)*smoothstep(.25,1.6,breaks);
    surface += vec3(.105,.13,.125)*ripples*(1.-shallows);
    gl_FragColor = vec4(surface + glints*.42,1.);
    #include <colorspace_fragment>
  }`;
