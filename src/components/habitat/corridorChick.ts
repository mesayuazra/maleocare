type Brush = CanvasRenderingContext2D;
const { sin, cos, PI, abs, floor } = Math;
const turn = PI * 2;
const smooth = (x: number) => x*x*(3-2*x);

function oval(c: Brush, x: number, y: number, w: number, h: number, color: string | CanvasGradient, angle = 0) {
  c.beginPath();
  c.ellipse(x,y,w,h,angle,0,turn);
  c.fillStyle = color;
  c.fill();
}

function shade(c: Brush, x: number, y: number, radius: number, light: string, middle: string, dark: string) {
  const paint = c.createRadialGradient(x,y,0,x,y,radius);
  paint.addColorStop(0,light);
  paint.addColorStop(.62,middle);
  paint.addColorStop(1,dark);
  return paint;
}

function line(c: Brush, color: string, width: number, ...points: number[]) {
  c.beginPath();
  c.moveTo(points[0],points[1]);
  for (let i=2; i<points.length; i+=2) c.lineTo(points[i],points[i+1]);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

// Fixed stippling follows each feather tract without flicker between frames.
function down(c: Brush, w: number, h: number, count: number, direction: number) {
  for (let layer=0; layer<3; layer++) {
    c.beginPath();
    for (let i=layer; i<count; i+=3) {
      const r = Math.sqrt(i/count), a = i*2.39996 + .22*sin(i*31);
      const x = cos(a)*r, y = sin(a)*r;
      c.moveTo(x*w,y*h);
      c.lineTo(x*(w+2)-direction*3+sin(i),y*(h+2)+2+sin(i*5));
    }
    c.strokeStyle = layer ? '#ffe5a937' : '#28130836';
    c.lineWidth = .65+layer*.15;
    c.stroke();
  }
}

// The ground plane is foreshortened. Both feet and torso follow the same
// closed track, with the outside foot taking slightly longer strides.
function ground(step: number, side = 0) {
  const t = step*turn/32;
  // Cross the trail on two shallow bends. Face along the tangent at each turn.
  const yaw = Math.atan2(-.62*cos(2*t),cos(t));
  return { x: 108*sin(t)+side*12*sin(yaw), y: 11*sin(2*t)+side*4*cos(yaw), yaw };
}

function leg(c: Brush, step: number, side: number, height: number) {
  const phase = step + (side === 1 ? 0 : 1);
  const start = floor(phase/2)*2;
  const t = Math.min(1,phase-start);
  const from = ground(step-(phase-start)-.5,side);
  const to = ground(step-(phase-start)+1.5,side);
  const hip = ground(step,side);
  const body = ground(step);
  const x = from.x+(to.x-from.x)*smooth(t)-body.x;
  const base = from.y+(to.y-from.y)*smooth(t)-body.y;
  const y = base-13*sin(PI*t);
  const dx = cos(hip.yaw), dz = -sin(hip.yaw);
  const hx = hip.x-body.x, hy = hip.y-body.y-height;
  const joint = (x+hx)*.5 - 10*dx;
  oval(c,x,base+1,16,3,'#512e1640');
  c.lineCap = 'round';
  line(c,'#493021',7,hx,hy,joint,y-31,x,y);
  line(c,'#b8834d',4,hx-1,hy,joint-1,y-31,x-1,y);
  for(let i=1;i<8;i++) {
    const q = i/8;
    const sx = x+(joint-x)*q;
    line(c,'#64422c99',.8,sx-2,y-31*q,sx+2,y-31*q);
  }
  for (const spread of [-.58,0,.58,PI]) {
    const length = spread===PI ? 10 : spread===0 ? 24 : 18;
    const tx = x+length*(dx*cos(spread)-dz*sin(spread));
    const ty = y+.33*length*(dz*cos(spread)+dx*sin(spread));
    line(c,'#51351e',3.6,x,y,tx,ty);
    line(c,'#d09555',1.8,x,y-1,tx,ty-1);
    line(c,'#35231c',1.2,tx,ty,tx+(tx-x)*.19,ty+1);
  }
}

function head(c: Brush, yaw: number, tilt: number, blink: number) {
  const facing = cos(yaw), depth = -sin(yaw);
  c.save();
  c.rotate(tilt*facing);
  oval(c,0,0,31,30,shade(c,-12,-20,54,'#cc995c','#714125','#37221a'));
  c.save();
  c.globalAlpha *= Math.min(1,1+depth);
  oval(c,4*facing,10,26,20,shade(c,-6,5,34,'#ffe4a8','#e5b775','#985a32'));
  c.restore();
  oval(c,0,-11,30,19,shade(c,-10,-25,39,'#91613c','#4a2a1c','#30201b'));
  down(c,30,29,600,facing);
  for (const side of [-1,1]) {
    const visible = side*facing*.86+depth*.5;
    if (visible<=0) continue;
    const x = facing*14-side*depth*20;
    const width = Math.min(1,visible*1.45);
    c.save();
    c.translate(x,-3);
    c.scale(width,1);
    line(c,'#e6b778',4,-side*10,-7,0,-11,side*7,-8);
    line(c,'#392019',5,-side*10,1,0,-2,side*7,0);
    c.scale(1,blink);
    oval(c,0,0,6.8,7,'#b08046');
    oval(c,0,0,6,6.4,'#1d120d');
    oval(c,0,0,5.2,5.6,'#090b0a');
    oval(c,-2,-2,1.9,1.7,'#fffbdd');
    oval(c,2,2,.8,.7,'#ac784a');
    c.restore();
  }
  if (depth>-.55) {
    c.save();
    c.translate(facing*26,5+depth*3);
    c.scale(Math.min(1,(depth+.55)*3),1);
    const tip = facing*21;
    const bill = c.createLinearGradient(0,-7,0,9);
    bill.addColorStop(0,'#f9ca79');
    bill.addColorStop(.6,'#bb7235');
    bill.addColorStop(1,'#68351f');
    c.beginPath();
    c.moveTo(-8,-3);
    c.quadraticCurveTo(0,-11,8,-3);
    c.lineTo(tip,7);
    c.lineTo(0,9);
    c.lineTo(-8,-3);
    c.fillStyle = bill;
    c.fill();
    line(c,'#673a23',1.2,-5,3,tip,7,5,3);
    oval(c,2*facing,-1,1.8,1,'#6e4124');
    c.restore();
  }
  c.restore();
}

const stops = [-5,0,5,11,16,21,27];

export function drawChick(c: Brush, seconds: number) {
  const cycle = seconds%30;
  const local = cycle%5;
  const bout = floor(cycle/5);
  const walk = Math.min(1,local/2.25);
  const step = stops[bout]+(stops[bout+1]-stops[bout])*smooth(walk);
  const {x,y,yaw} = ground(step);
  const facing = cos(yaw);
  const breathe = sin(turn*cycle*19/30);
  const bob = 3*sin(PI*step)**2;
  const dip = (start: number, duration: number) =>
    sin(PI*Math.min(1,Math.max(0,(local-start)/duration)))**2;
  const peck = dip(2.65,.81) + (bout%3===1 ? .97*dip(3.46,.55) : 0);
  const scan = dip(4,1);
  const profile = Math.round(yaw/PI)*PI;
  const look = yaw+(profile-yaw)*peck*.85+(bout%2 ? .5 : -.55)*scan+.07*sin(turn*cycle/3);
  c.translate(x,y);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.save();
  c.scale(1,.24);
  oval(c,18,0,93,72,shade(c,18,0,79,'#442410ac','#632f1555','#632f1500'));
  c.restore();
  const height = 65+bob-17*peck;
  leg(c,step,-1,height);
  leg(c,step,1,height);
  c.translate(0,-height-12-breathe);
  const lean = facing*.43*peck;
  c.rotate(lean);
  const w = 42+14*abs(facing);
  const back = sin(yaw);
  function tail() {
    c.save();
    for(let i=-2;i<=2;i++) {
      const tx = -53*facing+i*back*6, ty = -16+i*2;
      oval(c,tx,ty,10+19*abs(facing),7,shade(c,tx+9*facing,ty,24,'#9f653a','#633b27','#41281c'),.35*facing);
      line(c,'#dda15b77',1,tx+8*facing,ty+3,tx-17*facing,ty-6);
    }
    c.restore();
  }
  function neck() {
    c.save();
    // Pitch forward from the shoulders while both feet stay planted.
    c.rotate(-lean);
    c.translate((31+26*peck)*facing,-31-bob+38*peck);
    c.rotate(facing*(.34+1.68*peck));
    oval(c,0,0,29,40,shade(c,-9,-20,56,'#ffdfa3','#c28b4f','#6c4027'));
    down(c,26,34,400,facing);
    c.rotate(-facing*(.34+1.68*peck));
    c.translate((9+19*peck)*facing,-30+scan*4+breathe+38*peck);
    head(c,look,.19*scan-.07+bob*.022+1.45*peck,Math.min(1,.06+abs(local-4.21)*17));
    c.restore();
  }
  tail();
  const neckDepth = back-peck;
  if(neckDepth>-.2) neck();
  oval(c,0,0,w,43,shade(c,-16,-30,80,'#d9a564','#965c32','#4e2f1e'));
  c.save();
  c.globalAlpha = 1-Math.max(0,back);
  oval(c,9*facing,11,w*.82,32,shade(c,-5,3,56,'#ffdb94','#dca766','#83502c'));
  c.restore();
  down(c,w-2,41,1100,facing);
  if(neckDepth<.2) {
    c.save();
    c.globalAlpha = smooth(Math.min(1,(.2-neckDepth)/.4));
    neck();
    c.restore();
  }
  for (const side of [-1,1]) {
    if (side*facing<-.25) continue;
    c.save();
    c.globalAlpha = Math.min(1,1+side*facing*4);
    c.translate(-10*facing+side*back*34,-4);
    c.scale(side*Math.max(.22,abs(facing)),1);
    c.rotate(.18);
    oval(c,0,0,43,28,shade(c,8,-21,58,'#ac7143','#774223','#45271b'));
    for(let row=0;row<3;row++) {
      for(let i=0;i<6-row;i++) {
        const fx = -36+i*10+row*4, fy = 8-row*11+6*sin(i*.65);
        oval(c,fx,fy,16,6,'#b8814c',-.18);
        oval(c,fx+1,fy-.7,15,5.6,shade(c,fx+6,fy,20,'#995e36','#65391f','#41251a'),-.18);
      }
    }
    down(c,38,23,480,1);
    c.restore();
  }
  if(back>0) {
    c.save();
    c.globalAlpha = smooth(Math.min(1,back*3));
    tail();
    c.restore();
  }
}
