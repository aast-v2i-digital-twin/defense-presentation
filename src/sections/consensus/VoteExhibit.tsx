import { useId, useState } from 'react';
import './consensus.css';

const chapters = [
  ['Viewpoints', 'Position, distance and angle affect each camera’s view. The truck blocks B.'],
  ['Collection', 'A verified alert prompts the RSU to collect camera reports from nearby vehicles.'],
  ['Filtering', 'The RSU checks distance and time. D’s report is too old, so only A, B and C remain.'],
  ['Voting', 'One report with visual evidence per vehicle. Each camera result becomes a Yes or No vote.'],
  ['Decision', 'With enough reports, the majority decides. A and C vote Yes, so the RSU confirms the incident.'],
];
const vehicles = [
  { id: 'A', x: 212, y: 166, angle: 0, score: 0.86, yes: true, label: 'Clear view' },
  { id: 'B', x: 265, y: 302, angle: 0, score: 0.21, yes: false, label: 'Blocked' },
  { id: 'C', x: 974, y: 166, angle: 180, score: 0.82, yes: true, label: 'Clear view' },
  { id: 'D', x: 1034, y: 302, angle: 180, score: null, yes: false, label: 'Nearby' },
];
const cyan = '#5ce1ff', amber = '#ffc079', green = '#7de0a8', red = '#ff7988';

function Car({ x, y, angle, color }: { x: number; y: number; angle: number; color: string }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x="-43" y="-20" width="90" height="47" rx="14" fill="#030813" opacity=".65"/>
    {[-1,1].map(s => <g key={s} transform={`scale(1 ${s})`}>
      <rect x="-31" y="15" width="16" height="8" rx="3" fill="#020918"/>
      <rect x="19" y="15" width="16" height="8" rx="3" fill="#020918"/>
      <path d="M39 9L107 1L107 28L39 16Z" fill="#dbf9ff" opacity=".065"/>
    </g>)}
    <path d="M-37 -18Q-45 -16 -44 0Q-45 16 -37 18L28 19Q44 18 44 9V-9Q44 -18 28 -19Z" fill={color} stroke="#e8faff" strokeOpacity=".65"/>
    <path d="M-33 -12L-17 -16H10L25 -12Q30 0 25 12L10 16H-17L-33 12Z" fill="#071a32"/>
    <path d="M-21 -11L-13 -14H9Q15 0 9 14H-13L-21 11Z" fill={color}/>
    <path d="M-19 -9H8L-3 9H-19Z" fill="white" opacity=".2"/>
    <path d="M14 -13L24 -10L26 2Z" fill="#57839c"/>
    <path d="M40 -14V-6M40 6V14" stroke="white" strokeWidth="4"/>
    <path d="M-41 -13V-6M-41 6V13" stroke="#ff455e" strokeWidth="4"/>
  </g>;
}

export function VoteExhibit({ step, audience = false, preview = false }: { step: number; audience?: boolean; preview?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [scenario, setScenario] = useState(0);
  const [paused, pause] = useState(false);
  const [replay, reset] = useState(0);
  const phase = Math.min(4, step);
  const alternate = audience && phase === 4 ? scenario : 0;
  const reports = vehicles.map((v, i) => {
    if (alternate === 1 && i === 2) return { ...v, score: 0.38, yes: false };
    if (alternate === 2 && i > 0) return { ...v, score: null, yes: false };
    return v;
  });
  const outcomes = ['Confirmed', 'Not confirmed', 'Unresolved'];
  const accent = [green, red, amber][alternate];
  const [title, caption] = chapters[phase];
  const eligible = reports.filter(v => v.score !== null);
  const yes = eligible.filter(v => v.yes).length;
  const mean = (eligible.reduce((n, v) => n + (v.score ?? 0), 0) / eligible.length).toFixed(2);
  const result = phase === 4;
  return <div className={`rsu-film ${preview ? 'rsu-still' : ''} ${paused ? 'rsu-paused' : ''}`}>
    <div className="rsu-canvas" key={replay} data-phase={phase}>
      <svg viewBox="0 0 1200 422" role="img" aria-label={caption} width="100%" height="100%">
        <defs>
          <pattern id={uid+'grid'} width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" stroke="#427393" opacity=".19" fill="none"/>
          </pattern>
          <linearGradient id={uid+'road'} x2="0" y2="1">
            <stop stopColor="#152943"/><stop offset=".5" stopColor="#213856"/><stop offset="1" stopColor="#132844"/>
          </linearGradient>
          <radialGradient id={uid+'glow'}><stop stopColor={red} stopOpacity=".42"/><stop offset="1" stopColor={red} stopOpacity="0"/></radialGradient>
        </defs>
        <rect width="1200" height="422" fill={`url(#${uid}grid)`}/>
        {Array.from({length: 10}, (_,i) => <g key={i} transform={`translate(${125*i-12} 0) skewX(-18)`} fill="#132943" stroke="#27415e" opacity=".64">
          <rect y="-14" width="110" height="110" rx="7"/><rect y="367" width="110" height="92" rx="7"/>
          <path d="M12 10H78V43H43V78H12Z" fill="#1d3651"/>
        </g>)}
        <rect y="110" width="1200" height="242" fill={`url(#${uid}road)`}/>
        <path d="M0 110H1200M0 352H1200" stroke="#7993aa" strokeWidth="4"/>
        <path d="M0 121H1200M0 341H1200" stroke="#c7d9ec" strokeWidth="2" opacity=".65"/>
        <path d="M0 231H1200" stroke="#afc2d6" strokeWidth="3" strokeDasharray="32 24" opacity=".5"/>
        <path d="M0 104H1200M0 358H1200" stroke="#dbb766" strokeDasharray="24 24" strokeWidth="5" opacity=".55"/>
        <g className="rsu-focus">
          {phase===0 && <g className="rsu-cones">
            <path d="M254 166L601 146L607 251Z M930 166L614 146L614 251Z" fill={cyan} fillOpacity=".17" stroke={cyan} strokeWidth="1.5"/>
            <path d="M308 302L410 244L410 314Z" fill={amber} fillOpacity=".24" stroke={amber}/>
            <path d="M398 260V298" stroke={amber} strokeWidth="5" strokeLinecap="round" className="rsu-block"/>
          </g>}
          <circle cx="604" cy="201" r="111" fill={`url(#${uid}glow)`}/>
          <circle className="rsu-ping" cx="604" cy="201" r="72" stroke={red} fill="none" strokeWidth="3"/>
          <Car x={575} y={184} angle={24} color="#ef6d80"/><Car x={643} y={218} angle={-148} color="#d4af5a"/>
          <path d="M609 184L615 167M619 190L634 177M595 213L585 228" stroke="#ffe7b5" strokeWidth="4" strokeLinecap="round"/>
          <g transform="translate(397 241)">
            <rect x="0" y="4" width="132" height="57" rx="6" fill="#061124"/>
            <rect width="94" height="52" rx="4" fill="#536c86" stroke="#b3c7da" strokeWidth="2"/>
            <path d="M6 5H87M6 47H87" stroke="#9fb0cc" strokeWidth="3"/>
            <rect x="98" width="34" height="52" rx="8" fill="#a6bacb"/>
            <path d="M115 5H125V47H115Z" fill="#13243c"/>
            <text x="47" y="32" fontSize="16">Truck</text>
          </g>
          {phase>0 && reports.map((v,i) => {
            const d = `M${v.x} ${v.y} Q${v.x} ${i%2 ? 45 : 15} 600 54`;
            if (i===3 && phase>=2) return null;
            if (phase>=3 && v.score===null) return null;
            const color = phase>=3 ? (v.yes ? green : red) : cyan;
            return <g key={v.id}>
              <path d={d} fill="none" stroke={color} strokeWidth="2" opacity={phase===1 ? .62 : .33} strokeDasharray="6 8"/>
              {(phase===1 || v.score !== null) && <path d={d} pathLength="100" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" key={phase} className="rsu-signal" style={{animationDelay: i*.35+'s', color}}/>}
            </g>;
          })}
          <g transform="translate(600 51)">
            {phase>0 && <rect className="rsu-receive" x="-124" y="-33" width="248" height="66" rx="33" fill="none" stroke="#f3d98b" strokeWidth="2"/>}
            <rect x="-124" y="-33" width="248" height="66" rx="33" fill="#0c192b" stroke="#d4af5a" strokeWidth="2"/>
            <g transform="translate(-88 0)" stroke="#f3d98b" strokeWidth="3" fill="none" strokeLinecap="round">
              <path d="M-7 16L0 -4L7 16M-4 10H4M-8 -11Q-15 -4 -8 3M8 -11Q15 -4 8 3M-13 -16Q-25 -4 -13 8M13 -16Q25 -4 13 8"/>
              <circle cy="-4" r="2" fill="#f3d98b"/>
            </g>
            <text x="19" y="8" fill="#f3d98b" fontSize="24">RSU leader</text>
          </g>
          {reports.map((v,i) => {
            const color = i===3 ? '#adbed2' : i===1 ? amber : cyan;
            const label = phase===0 ? v.label : phase===1 ? 'Report sent'
              : i===3 ? 'Too late' : v.score===null ? 'No report'
              : phase===2 ? 'Eligible' : v.score+'  ·  '+(v.yes?'Yes':'No');
            const ink = phase===0 ? color : phase===1 ? cyan : v.score===null ? amber
              : phase===2 ? cyan : v.yes ? green : red;
            const y = i%2 ? 389 : 51;
            return <g key={v.id}>
              <g className="rsu-vehicle" opacity={v.score===null && phase>=2 ? .34 : 1}><Car {...v} color={color}/></g>
              <path d={`M${v.x} ${v.y+(i%2 ? 24 : -24)} V${y}`} stroke={ink} strokeWidth="2"/>
              <g transform={`translate(${v.x} ${y})`} key={label} className="rsu-label" style={{animationDelay: (phase===3 ? i*.28 : phase===2 && i===3 ? .35 : 0)+'s'}}>
                <rect x="-108" y="-25" width="216" height="50" rx="9" fill="#071426" stroke={ink} strokeWidth="1.6"/>
                <circle cx="-81" r="18" fill={ink}/>
                <text x="-81" y="7" fontSize="21" fill="#071022">{v.id}</text>
                <text x="20" y="7" fontSize="21" fill={ink}>{label}</text>
              </g>
            </g>;
          })}
          {result ? <g key={alternate} className="rsu-verdict">
            <rect x="541" y="272" width="344" height="72" rx="10" fill="#091b2b" stroke={accent} strokeWidth="2"/>
            <text x="713" y="301" fontSize="25" fill={accent}>{outcomes[alternate]}</text>
            <text x="713" y="329" fontSize="19">{yes} Yes · {eligible.length-yes} No · Mean {mean}</text>
          </g> : <text x="696" y="309" fill="#ffacb5" fontSize="22">Possible crash</text>}
        </g>
      </svg>
    </div>
    <div className="rsu-caption" key={phase}><strong>{title}</strong><span>{alternate===1 ? 'There are enough reports. Two of the three vehicles vote No.' : alternate===2 ? 'One eligible report is insufficient here. The RSU leaves the incident unresolved.' : caption}</span></div>
    {audience && !preview && <div className="rsu-actions">
      {result && outcomes.map((name, i) => <button key={name} aria-pressed={alternate===i} onClick={()=>setScenario(i)}>{name}</button>)}
      <button onClick={()=>pause(!paused)}>{paused?'Play':'Pause'}</button>
      <button onClick={()=>{reset(replay+1); pause(false);}}>Replay</button>
    </div>}
  </div>;
}
