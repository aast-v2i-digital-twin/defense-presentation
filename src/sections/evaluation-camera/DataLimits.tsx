import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cinemaMove } from '../../components/cinematicMotion';
import './data-limits.css';

const LIMITS = [
  { value: '21.3%', text: 'Recall: many positive samples are missed' },
  { value: '0 of 3', text: 'Source clips reached the 0.77 threshold' },
  { value: 'Outside', text: 'Crashes not directly involving our vehicle remain a limitation' },
  { value: 'Pi 3', text: 'Runtime not measured yet' },
];

export function DataLimits() {
  const [limits, setLimits] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setLimits(true), 14000); return () => clearTimeout(timer); }, []);
  const reduced = Boolean(useReducedMotion());
  const appear = (i: number) => ({
    initial: reduced ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { ...cinemaMove, delay: reduced ? 0 : i * 0.45 },
  });

  return <div className="data-limits">
    {!limits ? <div className="data-flow" key="data">
      <motion.div className="data-node" {...appear(0)}><strong>CCD + Nexar</strong><span>public dashcam datasets</span></motion.div>
      <motion.i {...appear(1)}>→</motion.i>
      <motion.div className="data-node" {...appear(2)}><strong>t − 0.2 s · t</strong><span>two-frame input</span></motion.div>
      <motion.i {...appear(3)}>→</motion.i>
      <motion.div className="data-node" {...appear(4)}><strong>5,107</strong><span>test samples</span></motion.div>
      <motion.div className="data-node data-missing" {...appear(5)}><strong>Project footage</strong><span>not yet collected</span></motion.div>
    </div> : <div className="limit-grid" key="limits">
      {LIMITS.map((limit, i) => <motion.div className="data-node limit" key={limit.value} {...appear(i)}>
        <strong>{limit.value}</strong><span>{limit.text}</span>
      </motion.div>)}
    </div>}
  </div>;
}
