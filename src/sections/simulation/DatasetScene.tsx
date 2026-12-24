import { motion, useReducedMotion } from 'motion/react';
import { cinemaEase } from '../../components/cinematicMotion';
import './dataset.css';

// cars: dot positions along one road (%), only to picture each situation; not data.
const SITUATIONS = [
  { title: 'Normal traffic', text: 'Cars move freely', cars: [5, 38, 71], seconds: 4 },
  { title: 'Rush hour', text: 'Many cars enter the roads', cars: [2, 14, 26, 38, 50, 62, 74, 86], seconds: 9 },
  { title: 'Stopped vehicle', text: 'One stopped car blocks a road', cars: [8, 20, 31, 41], seconds: 0 },
];
const FACTS = [['30', 'runs'], ['1 hour', 'each run'], ['10 s', 'average speed saved for every road']];

export function DatasetScene({ preview }: { preview: boolean }) {
  const still = Boolean(useReducedMotion()) || preview;
  const enter = (i: number) => ({
    initial: still ? false : { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0.5 * i, ease: cinemaEase },
  } as const);

  return <div className="dataset">
    <p className="dataset-why">No recorded traffic data for this area, so we generated our own with <strong>SUMO</strong> on the AAST Sheraton map.</p>
    <ul className="dataset-roads">
      {SITUATIONS.map((s, i) => <motion.li key={s.title} {...enter(i + 1)}>
        <strong>{s.title}</strong>
        <div className="dataset-road" aria-hidden="true">
          {s.cars.map((left) => <i key={left} style={still || !s.seconds ? { left: left + '%' }
            : { animation: `dataset-drive ${s.seconds}s linear ${-(left / 100) * s.seconds}s infinite` }} />)}
          {!s.seconds && <b />}
        </div>
        <span>{s.text}</span>
      </motion.li>)}
    </ul>
    <motion.dl className="dataset-facts" {...enter(4)}>
      {FACTS.map(([value, label]) => <div key={label}><dt>{value}</dt><dd>{label}</dd></div>)}
    </motion.dl>
  </div>;
}
