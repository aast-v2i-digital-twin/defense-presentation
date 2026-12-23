import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cinemaEase } from '../../components/cinematicMotion';
import { realMap } from './realMapData';
import './authentication.css';
import './setup.css';

const { view, rsu, campus, roads, blocks, tracks, seconds } = realMap;
const HOLD = 1.5; // seconds the last frame stays before the traffic loops

const CARDS = [
  { title: 'Real map', text: 'AAST Sheraton, from OpenStreetMap' },
  { title: 'SUMO', text: 'Moves the cars through the streets' },
  { title: 'OMNeT++ with Veins', text: 'Sends the radio messages (IEEE 802.11p)' },
  { title: 'One roadside unit (RSU)', text: 'About 300 m range, checks every message in a queue' },
];
const METHODS = ['No authentication', 'Shared-key MAC', 'ECDSA', 'Our method (V1)'];
const CAPTIONS = [
  'The real streets around AAST Sheraton, taken from OpenStreetMap.',
  'SUMO drives the cars. These are real traces from the 25-car traffic, 60 to 90 s.',
  'Every car sends its position 10 times per second over simulated IEEE 802.11p.',
  'One RSU hears cars within about 300 m. Every message waits its turn to be checked.',
  'Same map, same traffic. Only the security of the messages changes.',
];

function carAt(track: (typeof tracks)[number], t: number) {
  const i = Math.floor(t) - track.start;
  const a = track.points[i];
  if (!a) return null;
  const b = track.points[i + 1] ?? a;
  const f = t % 1;
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, angle: Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3 };
}

export function SimulationSetup({ step, audience, preview }: { step: number; audience: boolean; preview: boolean }) {
  const still = Boolean(useReducedMotion()) || preview;
  const [time, setTime] = useState(still ? 15 : 0);

  useEffect(() => {
    if (still) return;
    let raf = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - (last ?? now)) / 1000);
      last = now;
      setTime((t) => (t + dt >= seconds + HOLD ? 0 : t + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  const t = Math.min(time, seconds - 0.001);
  const cars = tracks.flatMap((track) => {
    const car = carAt(track, t);
    return car ? [{ ...car, near: Math.hypot(car.x - rsu.x, car.y - rsu.y) <= rsu.range }] : [];
  });
  const near = cars.filter((car) => car.near);
  const level = Math.min(step, 4);

  // The map never changes, so it is drawn once.
  const map = useMemo(() => <g>
    <g fill="#0F213E" stroke="#1E365C" strokeWidth="1">{blocks.map((d) => <path key={d} d={d} />)}</g>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {roads.map((r) => <path key={r.d + 'c'} d={r.d} stroke="#0A162C" strokeWidth={r.w * 4 + 6} />)}
      {roads.map((r) => <path key={r.d} d={r.d} stroke={r.major ? '#2B4B7C' : '#1B3459'} strokeWidth={r.w * 4 + 2} />)}
    </g>
    <path d={campus.d} fill="#1D3A6B" stroke="#D4AF5A" strokeWidth="3" />
    <text x={campus.x} y={campus.y + 7} textAnchor="middle" fill="#F3D98B" fontSize="22" fontWeight="700" fontFamily="var(--font-display)">AAST</text>
  </g>, []);

  return <div className="sim-setup">
    <div className="v1-stage">
      <div className="v1-hud-top">
        <div className="v1-beat-pill"><span className="v1-beat-index">0{level + 1}</span><span>{level < 4 ? CARDS[level].title : 'Four methods'}</span></div>
        <span className="v1-mode-tag">{audience ? 'Real map and real SUMO traces' : 'AAST Sheraton · SUMO + OMNeT++/Veins · IEEE 802.11p'}</span>
      </div>
      <svg className="v1-canvas" viewBox={`0 0 ${view.width} ${view.height}`} preserveAspectRatio="xMidYMid slice" role="img"
        aria-label="Real AAST Sheraton road map with SUMO vehicles sending messages to one roadside unit">
        <defs>
          <radialGradient id="sim-rsu-glow"><stop offset="0%" stopColor="#D4AF5A" stopOpacity="0.3" /><stop offset="100%" stopColor="#D4AF5A" stopOpacity="0" /></radialGradient>
        </defs>
        <motion.g initial={still ? false : { opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, ease: cinemaEase }} style={{ originX: 0.5, originY: 0.5 }}>{map}</motion.g>

        {level >= 3 && <g>
          <motion.circle cx={rsu.x} cy={rsu.y} fill="url(#sim-rsu-glow)" stroke="#D4AF5A" strokeWidth="2" strokeDasharray="10 8"
            initial={still ? false : { r: 0 }} animate={{ r: rsu.range }} transition={{ duration: 1.2, ease: cinemaEase }} />
          <text x={rsu.x + 215} y={rsu.y - 222} fill="#D4AF5A" fontSize="15" fontFamily="var(--font-mono)">~300 m range</text>
        </g>}

        {level >= 2 && near.map((car, i) => {
          const k = ((t * 1.6 + i * 0.37) % 1);
          return <g key={'m' + i}>
            <line x1={car.x} y1={car.y} x2={rsu.x} y2={rsu.y} stroke="#5CE1FF" strokeOpacity="0.18" strokeWidth="1.5" />
            <circle cx={car.x + (rsu.x - car.x) * k} cy={car.y + (rsu.y - car.y) * k} r="4.5" fill="#5CE1FF" />
          </g>;
        })}

        {level >= 1 && cars.map((car, i) => <rect key={'c' + i} x={-9} y={-4.5} width="18" height="9" rx="2"
          fill={level >= 2 && car.near ? '#5CE1FF' : '#9FB0CC'} stroke="#071022" strokeWidth="1.2"
          transform={`translate(${car.x} ${car.y}) rotate(${car.angle})`} />)}

        <g transform={`translate(${rsu.x} ${rsu.y})`}>
          <circle r="17" fill="#0B1730" stroke="#D4AF5A" strokeWidth="2.5" />
          <path d="M0 -10 L-6 9 M0 -10 L6 9 M-4 3 H4 M0 -10 V-13" stroke="#F3D98B" strokeWidth="2" fill="none" />
          <text x="24" y="6" fill="#F3D98B" fontSize="18" fontWeight="700" fontFamily="var(--font-display)">RSU</text>
          {level >= 3 && <text x="24" y="28" fill="#5CE1FF" fontSize="14" fontFamily="var(--font-mono)">{near.length} cars · {near.length * 10} msg/s</text>}
        </g>
      </svg>
      <div className="v1-caption-bar"><p className="v1-caption-text">{CAPTIONS[level]}</p>
        <span className="v1-verdict-badge is-neutral">{cars.length} cars on the map</span></div>
    </div>

    <ol className="sim-cards">
      {CARDS.map((card, i) => <motion.li key={card.title} className={i === level ? 'is-active' : ''}
        initial={false} animate={{ opacity: i <= level ? 1 : 0.28, x: i <= level ? 0 : 12 }} transition={{ duration: 0.5, ease: cinemaEase }}>
        <strong>{card.title}</strong><span>{card.text}</span>
      </motion.li>)}
      <motion.li className={'sim-methods' + (level === 4 ? ' is-active' : '')} initial={false}
        animate={{ opacity: level >= 4 ? 1 : 0.28 }} transition={{ duration: 0.5 }}>
        <strong>Same traffic, four methods</strong>
        <span className="sim-chips">{METHODS.map((m) => <span key={m} className={m.includes('V1') ? 'is-ours' : ''}>{m}</span>)}</span>
      </motion.li>
    </ol>
  </div>;
}
