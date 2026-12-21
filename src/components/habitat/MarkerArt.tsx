import { useId } from 'react';

type Motif = 'camera' | 'warning' | 'nest' | 'hatchery' | 'forest' | 'adult' | 'chick'
  | 'hatched' | 'review' | 'protected' | 'activity' | 'zoom-in' | 'zoom-out' | 'reset'
  | 'site' | 'inspection' | 'field-notes' | 'temperature' | 'humidity' | 'soil' | 'wind'
  | 'clock' | 'risk' | 'bell';

export function MarkerArt({ kind, size = 48 }: { kind: Motif; size?: number }) {
  const id = useId();
  const sand = `url(#${id}-sand)`;
  const teal = `url(#${id}-teal)`;
  const chick = kind === 'chick';
  return (
    <svg aria-hidden="true" className="marker-art" data-motif={kind} viewBox="0 0 48 48" width={size} height={size}
      stroke="#202d26" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${id}-sand`} x2=".35" y2="1">
          <stop stopColor="#fffce1"/><stop offset=".52" stopColor="#f7cc80"/><stop offset="1" stopColor="#a25c31"/>
        </linearGradient>
        <linearGradient id={`${id}-teal`} x2=".3" y2="1">
          <stop stopColor="#a6d5ae"/><stop offset=".48" stopColor="#488574"/><stop offset="1" stopColor="#163839"/>
        </linearGradient>
      </defs>
      {kind === 'site' && <>
        <ellipse cx="24" cy="40" rx="17" ry="5" fill={teal}/>
        <path fill={sand} strokeWidth="2" d="M24 42C21 38 7 26 7 18a17 17 0 1 1 34 0c0 8-14 20-17 24Z"/>
        <circle cx="24" cy="18" r="10" fill={teal}/>
        <path fill="#e6f3ae" d="M18 24Q15 14 30 11Q30 25 18 24Z"/>
        <path d="m18 24 7-7"/>
      </>}
      {kind === 'inspection' && <>
        <path fill={sand} d="M10 18V8q5-4 11 0v10m6 0V8q5-4 11 0v10"/>
        <path fill={teal} strokeWidth="2" d="M2 32 8 13q6-4 13 0v6h6v-6q6-4 13 0l6 19-20 1v-6h-4v6Z"/>
        <circle cx="24" cy="22" r="4" fill={sand}/>
        {[12,36].map(x => <g key={x}>
          <circle cx={x} cy="32" r="10.8" fill={sand}/>
          <circle cx={x} cy="32" r="7.5" fill="#143640"/>
          <circle cx={x-2} cy="30" r="2.7" fill="#eaffdb" stroke="none"/>
          <path d={`M${x} 37q4 0 5-5`} stroke="#7ac9bb" fill="none"/>
        </g>)}
      </>}
      {kind === 'field-notes' && <>
        <rect x="7" y="6" width="34" height="39" rx="5" fill={teal}/>
        <path fill="#fff0c1" d="M11 10h26v30H11Z"/>
        <path fill={sand} d="M15 14V7h5a4 4 0 0 1 8 0h5v7Z"/>
        <path fill="none" stroke="#28584d" strokeWidth="3" d="M16 21h16M16 27h11M16 33h7"/>
        <path fill={sand} d="m26 39 2-8 13-13 5 5-13 14Z"/>
      </>}
      {kind === 'temperature' && <>
        <path fill={sand} strokeWidth="2.5" d="M12 26V9a7 7 0 0 1 14 0v17a11 11 0 1 1-14 0Z"/>
        <path stroke="#ad4527" strokeWidth="5" d="M19 17v16"/>
        <circle cx="19" cy="35" r="6" fill="#ad4527" stroke="none"/>
        <path strokeWidth="3.5" d="M33 10h7m-7 8h4m-4 8h7"/>
      </>}
      {kind === 'humidity' && <>
        <path fill={teal} strokeWidth="2.5" d="M24 2C21 10 7 20 7 29a17 16 0 0 0 34 0C41 20 27 10 24 2Z"/>
        <path fill="none" stroke="#fcffdc" strokeWidth="4" d="M19 19q-9 11-1 17"/>
      </>}
      {kind === 'soil' && <>
        <path fill={sand} d="m2 29 21-8 23 8v9l-23 8-21-8Z"/>
        <path fill="#99572e" d="m2 29 21 8 23-8-23-8Z"/>
        <path fill={teal} d="M23 25Q6 25 5 7q17 0 18 18ZM24 20Q23 3 43 2q-2 20-19 18Z"/>
        <path fill="none" strokeWidth="3" d="M24 31v-9l9-10"/>
      </>}
      {kind === 'wind' && <>
        <path fill="none" stroke="#28584d" strokeWidth="5" d="M6 15h20a6 6 0 1 0-6-7M3 24h35a6 6 0 1 0-1-12M9 33h19a6 6 0 1 1-6 7"/>
        <path fill="none" stroke="#efc16c" strokeWidth="1.5" d="M6 14h20M3 23h35M9 32h19"/>
      </>}
      {kind === 'hatched' && <>
        <path fill={teal} d="M19 18Q5 18 4 5q13 1 15 13Zm9-1Q31 3 44 3q-1 12-16 14Z"/>
        <path fill="#9d653a" d="m6 21 9-5 8 4 8-6 11 8-16 16Z"/>
        <path fill={sand} strokeWidth="2.2" d="m6 21 9 5 6-8 8 10 6-8 7 2c2 13-6 23-18 23S4 36 6 21Z"/>
        <path fill="none" stroke="#fff8dc" strokeWidth="3" d="M11 29q1 7 7 10"/>
        <path fill="#875331" stroke="none" d="M30 34a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-4 4h3v2h-3z"/>
      </>}
      {kind === 'review' && <>
        <path fill={sand} stroke="#703f16" strokeWidth="2.2" d="M20 6q4-6 8 0l18 32q1 5-5 5H7q-6 0-5-5Z"/>
        <path fill="#e89923" stroke="#a76114" d="m24 11 15 27H9Z"/>
        <path fill="#502f15" stroke="none" d="M21 18h6l-1 12h-4zm0 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/>
      </>}
      {kind === 'clock' && <>
        <circle cx="24" cy="24" r="21" fill={sand} strokeWidth="2.2"/>
        <circle cx="24" cy="24" r="16" fill="#fff5d7"/>
        <path fill="none" stroke="#20544a" strokeWidth="4" d="M24 13v11l9 5"/>
        <circle cx="24" cy="24" r="2.5" fill={sand}/>
      </>}
      {kind === 'bell' && <>
        <circle cx="24" cy="39" r="6" fill={sand}/>
        <path fill={sand} strokeWidth="2.2" d="M20 9V6a4 4 0 0 1 8 0v3q10 3 10 16 0 6 5 10v3H5v-3q5-4 5-10 0-13 10-16Z"/>
        <path fill="none" stroke="#fff6cf" strokeWidth="3.5" d="M15 25q0-9 6-11"/>
        <path stroke="#875124" strokeWidth="2.5" d="M10 33h28"/>
      </>}
      {(kind === 'protected' || kind === 'risk') && <>
        <path fill={sand} strokeWidth="2.2" d="M24 2q8 6 19 7v12q0 16-19 25Q5 37 5 21V9q11-1 19-7Z"/>
        <path fill={kind === 'risk' ? 'currentColor' : teal} d="M24 8q7 5 14 5v8q0 13-14 19Q10 34 10 21v-8q7 0 14-5Z"/>
        <path fill="#143f37" opacity=".45" stroke="none" d="M24 9q7 5 13 5v7q0 12-13 18Z"/>
        <path fill="none" stroke="#fff2bb" strokeWidth="4.5" d={kind === 'risk' ? 'M24 16v9m0 6v.2' : 'm16 24 6 6 11-13'}/>
      </>}
      {kind === 'activity' && <>
        <path fill={sand} strokeWidth="2.5" d="M28 2 6 27h14l-3 19 25-29H27Z"/>
        <path fill="none" stroke="#fff7d4" strokeWidth="3" d="m23 12-9 11h9"/>
      </>}
      {(kind === 'zoom-in' || kind === 'zoom-out') && <g strokeWidth="3">
        <path fill={sand} d="m27 33 6-6 12 12-6 6Z"/>
        <circle cx="19" cy="19" r="16" fill={teal}/>
        <circle cx="19" cy="19" r="12.5" fill="#ecf5db" stroke="none"/>
        <path d="M12 19h14" strokeWidth="4"/>
        {kind === 'zoom-in' && <path d="M19 12v14" strokeWidth="4"/>}
      </g>}
      {kind === 'reset' && <>
        <path fill={teal} strokeWidth="2.4" d="M10 11a19 19 0 1 1-4 21l7-3a12 12 0 1 0 3-13Z"/>
        <path fill={sand} strokeWidth="2.4" d="m4 5 17 15H4Z"/>
      </>}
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
