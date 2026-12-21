const ease = (t: number) => {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
};

function stance(x: number, z: number, direction: number, time: number) {
  return {
    x, z, direction,
    lean: 0.018 * Math.sin(2.2 * time),
    nod: 0.055 * Math.sin(3.1 * time),
    rise: 0.006 * Math.sin(3 * time),
    feet: [
      { x: x - direction * 0.145, lift: 0 },
      { x: x + direction * 0.145, lift: 0 },
    ],
  };
}

export type Pose = ReturnType<typeof stance>;

// Move one foot at a time between fixed world-space footholds. Each route
// starts and finishes in the same stance, including the return journey.
function walk(pose: Pose, from: number, to: number, steps: number, progress: number) {
  const phase = steps * progress;
  const step = (to - from) / steps;
  pose.x = from + progress * (to - from);
  pose.lean += 0.24 * Math.sqrt(Math.max(0, Math.sin(Math.PI * progress)));
  pose.rise += 0.033 * Math.sin(Math.PI * phase) ** 2;
  pose.nod += 0.085 * Math.sin(Math.PI * 2 * phase);
  pose.feet.forEach((foot, i) => {
    const first = step * pose.direction > 0 ? i : 1 - i;
    const start = first + 2 * Math.floor((phase - first) / 2);
    const u = Math.min(1, phase - start);
    const offset = pose.direction * (i ? 0.145 : -0.145);
    const a = start < 2 ? from + offset : from + step * (start - 0.5);
    const b = start < 0 ? from + offset : start + 2 >= steps ? to + offset : from + step * (start + 1.5);
    foot.x = a + (b - a) * ease(u);
    foot.lift = 0.089 * Math.sin(Math.PI * u);
  });
  return pose;
}

// Only the scratching foot moves across the sand. Keep breathing on the
// continuous clock so it carries through each pause and the sequence boundary.
const lower = 0.92;
const rise = 0.86;
const bouts = [
  { idle: 1.1, strokes: [1.32, 1.18, 1.46], rest: 1.23 },
  { idle: 0.68, strokes: [1.26, 1.49], rest: 1.54 },
  { idle: 0.87, strokes: [1.39, 1.16, 1.24, 1.43], rest: 1.08 },
].map(bout => ({
  ...bout,
  duration: bout.idle + lower + bout.strokes.reduce((a, b) => a + b) + rise + bout.rest,
}));
const period = bouts.reduce((sum, bout) => sum + bout.duration, 0);

export function digger(time: number): Pose {
  const pose = stance(0.17, 1.56, 1, time);
  let t = time % period;
  let index = 0;
  while (index < bouts.length - 1 && t >= bouts[index].duration) {
    t -= bouts[index++].duration;
  }
  const { idle, strokes, rest, duration } = bouts[index];
  const end = duration - rest;
  const bend = ease((t - idle) / lower) - ease((t - end + rise) / rise);
  const glance = ease((t - end) / rest);
  pose.lean += 0.91 * bend;
  pose.nod += 0.49 * bend - 0.14 * Math.sin(Math.PI * glance);
  pose.rise -= 0.052 * bend;

  t -= idle + lower;
  if (t < 0) return pose;
  for (const [i, beat] of strokes.entries()) {
    if (t >= beat) {
      t -= beat;
      continue;
    }
    const u = t / beat;
    const reach = ease(u / 0.26);
    const push = ease((u - 0.26) / 0.42);
    const recover = ease((u - 0.68) / 0.32);
    const foot = pose.feet[i % 2];
    foot.x += 0.15 * reach - 0.33 * push + 0.18 * recover;
    foot.lift = 0.095 * Math.sin(Math.PI * reach) + 0.055 * Math.sin(Math.PI * recover);
    pose.lean += 0.075 * (push - recover);
    pose.nod += 0.105 * Math.sin(2 * Math.PI * ease(u));
    break;
  }
  return pose;
}

export function walker(time: number): Pose {
  const t = time % 23;
  const returning = t >= 11.1;
  const direction = returning ? 1 : -1;
  const elapsed = returning ? t - 11.1 : t;
  const from = -1.73 * direction;
  const middle = returning ? 0.38 : -0.12;
  const stop = returning ? 4.55 : 3.95;
  const resume = stop + (returning ? 1.43 : 1.81);
  const pose = stance(elapsed < resume ? middle : -from, -2.85, direction, time + 1.75);
  if (elapsed < stop) return walk(pose, from, middle, 8, elapsed / stop);
  if (elapsed >= resume && elapsed < 9.42) {
    return walk(pose, middle, -from, 6, (elapsed - resume) / (9.42 - resume));
  }
  const rest = elapsed < resume ? elapsed - stop : elapsed - 9.42;
  pose.nod += 0.29 * Math.sin(4.1 * rest) * Math.sin(Math.PI * Math.min(1, rest / 1.4));
  return pose;
}
