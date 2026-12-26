/* Shared line drawings. Each is centred on 0,0. */
const CYAN = '#5CE1FF';

export function TopCar({ x, y, color = '#9FB0CC', angle = 0, brake = false }: { x: number; y: number; color?: string; angle?: number; brake?: boolean }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x="-52" y="-24" width="104" height="48" rx="15" fill={color} />
    <path d="M-20 -17 H18 L30 -11 V11 L18 17 H-20 L-29 11 V-11Z" fill="#12223a" />
    <rect x="-14" y="-12" width="27" height="24" rx="4" fill={color} opacity=".6" />
    <path d="M-50 -17 v11 M-50 6 v11" stroke={brake ? '#ff354c' : '#7c354a'} strokeWidth={brake ? 8 : 5} />
    <path d="M50 -17 v9 M50 8 v9" stroke="#F6EFDC" strokeWidth="4" />
  </g>;
}

export function TopLorry({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-105" y="-34" width="150" height="68" rx="5" fill="#465d82" stroke="#9FB0CC" strokeWidth="2" />
    <path d="M-80 -34 V34 M-40 -34 V34 M0 -34 V34" stroke="#34486A" strokeWidth="3" />
    <rect x="52" y="-29" width="48" height="58" rx="9" fill="#9FB0CC" />
    <path d="M-104 -24 v13 M-104 11 v13" stroke="#ff354c" strokeWidth="8" />
  </g>;
}

export function Crash({ x, y, pulse }: { x: number; y: number; pulse: number }) {
  return <g>
    <circle cx={x} cy={y} r={70 + 60 * pulse} fill="none" stroke="#FF7988" strokeWidth="4" opacity={1 - pulse} />
    <TopCar x={x - 28} y={y - 16} color="#FF7988" angle={24} />
    <TopCar x={x + 52} y={y + 18} color="#d8e1ed" angle={-38} />
  </g>;
}

export function Mast({ x, y, signal = 1 }: { x: number; y: number; signal?: number }) {
  return <g transform={`translate(${x} ${y})`} fill="none" stroke="#D4AF5A" strokeWidth="5" strokeLinecap="round">
    <path d="M-28 62 L0 -52 L28 62 M-20 30 H20 M-12 -4 H12" />
    <circle cy="-56" r="8" fill="#F3D98B" stroke="none" />
    <path d="M-24 -78 a32 32 0 0 0 0 44 M24 -78 a32 32 0 0 1 0 44 M-42 -94 a56 56 0 0 0 0 76 M42 -94 a56 56 0 0 1 0 76" stroke={CYAN} opacity={signal} />
  </g>;
}

export function Screen({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" stroke={CYAN} strokeWidth="4">
    <rect x="-68" y="-52" width="136" height="88" rx="7" fill="#0B1730" />
    <path d="M-20 56 H20 M0 36 V56" />
    <path d="M-52 18 L-22 -8 L2 6 L26 -24 L52 -10" stroke="#9FB0CC" strokeWidth="3" />
    <circle cx="26" cy="-24" r="8" fill="#FF7988" stroke="none" />
  </g>;
}

export function Server({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} fill="#0B1730" stroke="#9FB0CC" strokeWidth="4">
    {[-48, -13, 22].map((top) => <g key={top}><rect x="-55" y={top} width="110" height="28" rx="4" /><path d={`M-40 ${top + 14} h42`} /><circle cx="36" cy={top + 14} r="4" fill={CYAN} stroke="none" /></g>)}
  </g>;
}

export function Service({ x, y, kind, scale = 1 }: { x: number; y: number; kind: 'ambulance' | 'fire' | 'police'; scale?: number }) {
  const body = { ambulance: '#F6EFDC', fire: '#FF7988', police: '#9FB0CC' }[kind];
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-62 30 V-26 Q-62 -34 -54 -34 H22 L48 -6 L62 0 V30 Z" fill={body} />
    <path d="M26 -26 L42 -6 H26 Z" fill="#12223a" />
    <rect x="-22" y="-45" width="24" height="11" rx="3" fill={CYAN} />
    {kind === 'ambulance' && <path d="M-28 -21 V11 M-44 -5 H-12" stroke="#ff354c" strokeWidth="10" />}
    {kind === 'fire' && <path d="M-54 -20 H14 M-54 -6 H14 M-44 -20 V-6 M-26 -20 V-6 M-8 -20 V-6 M8 -20 V-6" stroke="#F6EFDC" strokeWidth="4" />}
    {kind === 'police' && <path d="M-26 -24 L-10 -18 V-4 Q-12 8 -26 14 Q-40 8 -42 -4 V-18 Z" fill="#12264B" />}
    <circle cx="-36" cy="32" r="13" fill="#071022" stroke="#9FB0CC" strokeWidth="4" /><circle cx="34" cy="32" r="13" fill="#071022" stroke="#9FB0CC" strokeWidth="4" />
  </g>;
}
