import { motion, useReducedMotion } from 'motion/react';
import { cinemaMove } from '../../components/cinematicMotion';

const locations = [[146, 197], [365, 115], [596, 115], [828, 149], [988, 149]];
const captions = ['Vehicle observations', 'Roadside unit', 'Backend verification', 'Twin state', 'Proposed dashboard'];

export function Architecture({ step, dashboard = false }: { step: number; dashboard?: boolean }) {
  const reduced = useReducedMotion();
  const active = Math.min(step, dashboard ? 4 : 3);
  const end = locations[active];
  const prior = locations[Math.max(0, active - 1)];
  return <div className="architecture-exhibit">
    <svg viewBox="0 0 1090 325" role="img" aria-label="Vehicle sensors send observations to the roadside unit, backend verification reconstructs the twin, and a proposed dashboard displays state and forecasts.">
      <path d="M0 252L254 161l233 62-288 102H0z" fill="#162b49" />
      <path d="M-10 315l282-115 225 53m-297 72 282-113" fill="none" stroke="#466582" strokeWidth="2" />
      <path d="M5 286l263-102" stroke="#9fb0cc" strokeWidth="2" strokeDasharray="17 13" />
      <path d="M317 137l52-30 58 29-54 34zM543 139l59-34 68 35-63 36zM754 188l72-42 78 41-74 47z" fill="#142945" stroke="#436081" />
      <path d="M147 196L365 115H596L828 149H988" stroke="#527194" fill="none" strokeDasharray="5 8" />
      {locations.slice(0, active).map(([x, y], i) =>
        <line key={i} x1={x} y1={y} x2={locations[i + 1][0]} y2={locations[i + 1][1]} stroke="#5ce1ff" strokeWidth="2.5" />)}
      <g transform="translate(100 172)" fill="#1f4061" stroke="#5ce1ff" strokeWidth="2">
        <path d="M0 29l19-25 39-4 29 17v20l-55 17L0 42z" /><path d="M19 4l16 12 35-7M34 16l-7 16L0 29"/>
        <circle cx="15" cy="45" r="7" fill="#071022" /><circle cx="64" cy="44" r="7" fill="#071022" /><circle cx="47" cy="0" r="5" fill="#5ce1ff"/>
      </g>
      <g transform="translate(365 113)" stroke="#d4af5a" fill="none" strokeWidth="2">
        <path d="M-16 32L0-83l16 115M-13 17h26M-8-13h16M-4-43h8m-21-22a23 23 0 0 1 0-28m34 0a23 23 0 0 1 0 28m-45 6a33 33 0 0 1 0-41m56 0a33 33 0 0 1 0 41"/>
        <circle cy="-81" r="4" fill="#f3d98b" />
      </g>
      <g transform="translate(566 47)" fill="#101f35" stroke="#9fb0cc">
        {[0, 19, 38].map(y => <g key={y}><rect y={y} width="63" height="15" rx="2" /><path d={'M8 ' + (y+7) + 'h22'} /><circle cx="50" cy={y+7} r="2" fill="#5ce1ff"/></g>)}
      </g>
      <g transform="translate(795 114)" fill="none" stroke="#5ce1ff" strokeWidth="2">
        <path d="M-27 66l59-32 83 36m-95 12 53-31m-77 23 55-32m-55 0 83 40m-65-50 85 41" opacity=".52" />
        <path d="M0 24l18-22 38 3 20 15v22L45 53 0 36zM18 2l15 17 23-14m-23 14-7 12L0 24"/>
      </g>
      <g transform="translate(953 97)" fill="#10213b" stroke={dashboard ? '#d4af5a' : '#607599'}>
        <rect width="74" height="47" rx="3"/><path d="M8 34l16-13 8 7 12-15 21 7M30 52h14" fill="none" />
      </g>
      <motion.circle key={active} r="5.5" fill="#5ce1ff" initial={reduced ? false : { cx: prior[0], cy: prior[1] }} animate={{ cx: end[0], cy: end[1] }} transition={cinemaMove} />
    </svg>
    <ol aria-label="Physical and digital layers">
      {captions.map((caption, i) => <li key={caption} className={i === active ? 'architecture-active' : undefined}>{caption}</li>)}
    </ol>
  </div>;
}
