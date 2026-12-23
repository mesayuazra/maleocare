'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef } from 'react';
import { drawChick } from './corridorChick';

// A pair of pinnate fronds close to the lens. Each leaflet hinges at its stem.
function frond(ctx: CanvasRenderingContext2D, time: number, size: number) {
  ctx.save();
  ctx.scale(size, size);
  ctx.rotate(.035 * Math.sin(time) + .011 * Math.sin(time*1.7));
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(112, 4, 197, 135);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#928737';
  ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const u = i / 24;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(224*u - 27*u*u, 8*u + 127*u*u);
      ctx.rotate(.18 + .8*u + side*(1.08 - .65*u) + .055*Math.sin(time - u*3 + side));
      const l = (118 - 98*u) * (1 + .08*Math.sin(i*3.5));
      const ink = ctx.createLinearGradient(0,-9,0,9);
      ink.addColorStop(0,'#79942b');
      ink.addColorStop(.45,'#354f12');
      ink.addColorStop(.5,'#95a23a');
      ink.addColorStop(.55,'#4d6819');
      ink.addColorStop(1,'#172f0f');
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.bezierCurveTo(l*.35,-18,l*.69,-6,l,l*.28);
      ctx.quadraticCurveTo(l*.52,1,0,4);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// Low beach plants move independently of the overhead canopy.
function beachLeaves(ctx: CanvasRenderingContext2D, time: number, scale: number) {
  ctx.save();
  ctx.scale(scale,scale);
  for (let i=0; i<9; i++) {
    ctx.save();
    ctx.translate(i*7,0);
    ctx.rotate(.14+i*.17+.044*Math.sin(time+i*.65)+.018*Math.cos(time*1.8));
    const length = 89+38*Math.sin(i*2.8)+i*3;
    const ink = ctx.createLinearGradient(-16,0,17,0);
    ink.addColorStop(0,'#243b11');
    ink.addColorStop(.48,'#46651b');
    ink.addColorStop(.52,'#abc14d');
    ink.addColorStop(.57,'#77952a');
    ink.addColorStop(1,'#425914');
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.bezierCurveTo(-26,-length*.45,-16,-length*.77,5,-length);
    ctx.bezierCurveTo(16,-length*.76,28,-length*.56,0,0);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function NestBCorridor({ onReady, onFailure }: { onReady: () => void; onFailure?: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // Paint the canvas before the backdrop's load event can reveal the feed.
  useLayoutEffect(() => {
    const layer = canvas.current!;
    const ctx = layer.getContext('2d')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let time = 0;
    let previous = 0;
    function animate(now: number) {
      if (now - previous >= 1000/30 - 1) paint(now);
      else frame = requestAnimationFrame(animate);
    }
    function paint(now: number) {
      cancelAnimationFrame(frame);
      const w = layer.clientWidth, h = layer.clientHeight;
      const scale = Math.min(devicePixelRatio, 2);
      if (layer.width !== Math.round(w*scale) || layer.height !== Math.round(h*scale)) {
        layer.width = Math.round(w*scale);
        layer.height = Math.round(h*scale);
      }
      if (!reduced.matches) time += Math.min(50, now - previous) / 1000;
      previous = now;
      ctx.setTransform(scale,0,0,scale,0,0);
      ctx.clearRect(0,0,w,h);
      const unit = Math.min(w/490,h/940);
      ctx.save();
      ctx.translate(w*.5,h*.745);
      ctx.scale(unit,unit);
      drawChick(ctx,time);
      ctx.restore();
      const leaves = Math.min(w/870,h/800);
      ctx.save();
      ctx.translate(-20*leaves,h+8*leaves);
      beachLeaves(ctx,time*1.27,leaves);
      ctx.translate(w+40*leaves,0);
      ctx.scale(-1,1);
      beachLeaves(ctx,time*1.04+2,leaves*1.28);
      ctx.restore();
      ctx.translate(0,h*.12);
      frond(ctx,time*1.12,leaves);
      ctx.translate(w,-h*.09);
      ctx.scale(-1,1);
      frond(ctx,time*.93+1,leaves*1.3);
      if (!reduced.matches) frame = requestAnimationFrame(animate);
    }
    const redraw = () => paint(performance.now());
    const observer = new ResizeObserver(redraw);
    observer.observe(layer);
    reduced.addEventListener('change',redraw);
    redraw();
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change',redraw);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <>
    <Image src="/assets/zones/nest-b.webp" alt="Sunlit coastal trail through pandanus and palms" fill
      unoptimized loading="eager" style={{ objectFit: 'cover' }} onLoad={onReady} onError={onFailure ?? onReady} />
    <canvas ref={canvas} role="img" aria-label="A newly hatched Maleo chick walking and foraging along the sandy corridor"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
  </>;
}
