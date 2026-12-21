import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { Mesh, MeshBasicMaterial, PerspectiveCamera, Raycaster, Vector3, type Scene } from 'three';

type Props = {
  pan: number;
  reduced: boolean;
  target?: 'digging-maleo' | 'nest-terrain';
  indicator: RefObject<HTMLDivElement | null>;
};

// The bird's animated grid includes transparent texels. Sample its alpha once,
// then project the same visible vertices in each new digging pose.
function targetVertices(mesh: Mesh): number[] {
  if (mesh.name === 'nest-terrain') return mesh.geometry.userData.moundVertices;
  const uv = mesh.geometry.attributes.uv;
  if (!(mesh.material instanceof MeshBasicMaterial) || !mesh.material.map) return [];
  const image = mesh.material.map.image as HTMLImageElement;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0, 128, 128);
  const pixels = ctx.getImageData(0, 0, 128, 128).data;
  const indices = [];
  for (let i = 0; i < uv.count; i++) {
    const x = Math.round(uv.getX(i)*127);
    const y = Math.round((1-uv.getY(i))*127);
    if (pixels[(128*y+x)*4+3] > 80) indices.push(i);
  }
  return indices;
}

// The lens shifts within the same view volume, without translating the
// camera. Fixed scenery can therefore only change visibility on reframing.
function obstructed(scene: Scene, camera: PerspectiveCamera, target: Mesh, centre: Vector3) {
  const direction = centre.clone().sub(camera.position);
  const ray = new Raycaster(camera.position, direction.clone().normalize(), 0, direction.length()-.1);
  const solid: Mesh[] = [];
  scene.traverseVisible(object => {
    if (object instanceof Mesh && object !== target && object.castShadow && !object.material.alphaTest) {
      solid.push(object);
    }
  });
  return ray.intersectObjects(solid, false).length > 0;
}

function track(mesh: Mesh) {
  const indices = targetVertices(mesh);
  const point = new Vector3();
  const centre = new Vector3();
  let lastView = '';
  let blocked = false;
  return (camera: PerspectiveCamera, scene: Scene, box: HTMLDivElement, width: number, height: number) => {
    const view = width + '/' + height + '/' + camera.position.toArray().join('/');
    const positions = mesh.geometry.attributes.position;
    let left = Infinity, right = -Infinity, top = -Infinity, bottom = Infinity;
    centre.setScalar(0);
    for (const i of indices) {
      point.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
      centre.add(point);
      point.project(camera);
      if (point.z < -1 || point.z > 1) continue;
      left = Math.min(left,point.x);
      right = Math.max(right,point.x);
      top = Math.max(top,point.y);
      bottom = Math.min(bottom,point.y);
    }
    if (lastView !== view) {
      lastView = view;
      blocked = obstructed(scene,camera,mesh,centre.divideScalar(indices.length));
    }
    box.hidden = blocked || left < -1 || right > 1 || bottom < -1 || top > 1 || left >= right;
    if (box.hidden) return;
    const pad = Math.max(4, height*.014);
    const x = (left+1)*width/2-pad;
    const y = (1-top)*height/2-pad;
    box.style.transform = `translate3d(${x}px,${y}px,0)`;
    box.style.width = (right-left)*width/2+2*pad+'px';
    box.style.height = (top-bottom)*height/2+2*pad+'px';
  };
}

export default function DetailCameraRig({ pan, reduced, indicator, target }: Props) {
  const invalidate = useThree(state => state.invalidate);
  const offset = useRef(pan);
  const projection = useRef<ReturnType<typeof track> | null>(null);
  const previous = useRef('');
  useLayoutEffect(() => { invalidate(); }, [invalidate, pan, reduced]);

  useFrame(({ camera, scene, size: { width, height } }, delta) => {
    if (!(camera instanceof PerspectiveCamera) || !width || !height) return;
    const distance = pan-offset.current;
    if (reduced || Math.abs(distance)<.001) offset.current = pan;
    else {
      offset.current += distance*(1-Math.exp(-12*Math.min(delta,.08)));
      invalidate();
    }
    // Move the optical window inside the original frustum. At centre the
    // original FOV is restored; neither limit can expose unfinished edges.
    const shift = offset.current*.055;
    const key = [width,height,shift].join('/');
    const changed = previous.current !== key;
    if (changed) {
      previous.current = key;
      const extra = Math.abs(shift);
      if (extra) camera.setViewOffset(width*(1+2*extra),height*(1+2*extra),
        width*(extra+shift),height*extra,width,height);
      else camera.clearViewOffset();
      camera.updateMatrixWorld();
    }
    const box = indicator.current;
    if (!target || !box) return;
    const mesh = scene.getObjectByName(target);
    if (!(mesh instanceof Mesh) || !mesh.visible) {
      box.setAttribute('hidden', '');
      projection.current = null;
      return;
    }
    if (!projection.current) projection.current = track(mesh);
    else if (!changed && target === 'nest-terrain') return;
    projection.current(camera,scene,box,width,height);
  });
  return null;
}
