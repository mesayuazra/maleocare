import { useId } from 'react';

type Motif = 'camera' | 'warning' | 'nest' | 'hatchery' | 'forest' | 'adult' | 'chick';

export function MarkerArt({ kind }: { kind: Motif }) {
  const id = useId();
  const sand = `url(#${id}-sand)`;
  const teal = `url(#${id}-teal)`;
  const chick = kind === 'chick';
  return (
    <svg aria-hidden="true" className="marker-art" viewBox="0 0 48 48" width="48" height="48"
      stroke="#202d26" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${id}-sand`} x2=".35" y2="1">
          <stop stopColor="#fffce1"/><stop offset=".52" stopColor="#f7cc80"/><stop offset="1" stopColor="#a25c31"/>
        </linearGradient>
        <linearGradient id={`${id}-teal`} x2=".3" y2="1">
          <stop stopColor="#a6d5ae"/><stop offset=".48" stopColor="#488574"/><stop offset="1" stopColor="#163839"/>
        </linearGradient>
      </defs>
      {kind === 'camera' && <>
        <path fill={sand} d="M20 29h8v9l7 2v3H13v-3l7-2z"/>
        <path fill={teal} d="M4 14 29 9l14 6v19l-27 3-12-6z"/>
        <path fill="#30463b" d="m4 14 12 5v18L4 31z"/>
        <path fill={sand} d="M2 12 30 6l16 7-31 6z"/>
        <path stroke="#ffe7a3" d="m7 21 5 2m-5 3 5 2"/>
        <circle fill={sand} cx="29" cy="26" r="10"/>
        <circle fill="#0d262d" cx="29" cy="26" r="7"/>
        <path stroke="#67c2bd" strokeWidth="2.6" d="M26 29q5 4 7-3"/>
        <circle stroke="none" fill="white" cx="27" cy="23" r="2.3"/>
        <circle fill="#e7ffab" cx="40" cy="19" r="2"/>
      </>}
      {kind === 'warning' && <>
        <path fill={sand} d="M21 5q3-5 6 0l19 34q1 4-4 4H6q-5 0-4-4z"/>
        <path fill="#94382a" stroke="#6c301f" d="m24 10 16 28H8z"/>
        <path fill="#fff4cd" stroke="none" d="M21 18h6l-1.5 11h-3zM21.5 34a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0"/>
      </>}
      {kind === 'nest' && <>
        <path fill={teal} d="M18 39Q2 36 1 15q13 3 17 24m11 0q1-19 18-23-3 21-18 23"/>
        <path fill={sand} d="M11 28C10 16 19 3 25 4c10 1 19 28 7 34-9 5-20 0-21-10Z"/>
        <path stroke="#fffbe2" strokeWidth="4" d="M17 22q1-7 6-11"/>
        <path fill="#90562d" d="M2 30q20 8 44-1l-9 12-14 3-14-4z"/>
        <path stroke="#efbc67" d="m9 35 17 5m-6-1 18-5"/>
      </>}
      {kind === 'hatchery' && <>
        <path fill={sand} d="M6 23 18 9l24 11v19L18 43 6 39z"/>
        <path fill="#bf6336" d="M1 24 15 6l20 2 12 14-19 4L15 12 5 27z"/>
        <path stroke="#ffda85" d="m16 9 13 14 14-2M23 12l7 8m0-8 6 7"/>
        <path fill="#21473e" d="M11 41V28h9v14zm16-11 11-2v7l-11 2z"/>
      </>}
      {kind === 'forest' && <>
        <path fill={teal} d="M23 44Q1 42 3 13q21 7 20 31"/>
        <path fill="#bad979" d="M22 40Q15 14 45 4q-1 31-23 36"/>
        <path fill="none" d="M20 46q5-17 17-31M21 43 10 24"/>
      </>}
      {(kind === 'adult' || chick) && <>
        <circle cx="24" cy="24" r="21" fill={teal} stroke="#f3d184" strokeWidth="2"/>
        <path fill={chick ? sand : '#283536'} d="M6 34q3-9 12-11l4-8Q23 8 29 8q10 0 10 12l-5 6q5 10-9 17Q13 43 6 34Z"/>
        {!chick && <path fill="#22282b" d="M22 14Q21 2 30 3q6 0 6 9z"/>}
        <path fill={chick ? '#fff0c7' : '#efd3be'} stroke="none" d="M12 38q13-2 21-14 4 12-9 18-7 0-12-4"/>
        <path fill={chick ? '#a36332' : teal} d="M6 33q7-12 20-8-1 10-16 12l5-4z"/>
        <path fill={chick ? '#ffe9ba' : '#e59943'} d="M24 18q6-10 14-3l-1 7-8 3z"/>
        <path fill={sand} d="M36 17q8 0 11 7l-12-2z"/>
        <circle cx="31" cy="17.5" r="2.6" fill="#142026"/>
        <circle cx="30" cy="16.5" r="1" fill="white" stroke="none"/>
      </>}
    </svg>
  );
}
