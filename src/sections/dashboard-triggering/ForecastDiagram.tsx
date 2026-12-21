import { motion, useReducedMotion } from 'motion/react';
import { cinemaMove } from '../../components/cinematicMotion';

const streets = ['M0 66L280 53l82 32 328 16 106-45 344-9','M0 188l297-17 104 17 398 5 87 63 254 16','M0 308l286-14 130 16 352 21 142 22 230-18','M133 0l8 350','M327 0l-32 171-9 123 6 67','M563 0l-14 366','M794 0l7 192-32 140','M1018 0l-62 355'];
const cars = [[52,186], [164,181], [233,175], [418,187], [640,191], [85,63], [230,55], [733,80], [895,255], [993,265]];

export function ForecastDiagram({ step }: { step: number }) {
  const reduced = useReducedMotion();
  return <div className="forecast-board">
    <svg viewBox="0 0 1140 352" role="img" aria-label="Illustrative traffic network showing target road and neighboring observations feeding a forecast">
      <rect width="1140" height="352" fill="#0b1a30"/>
      <g fill="none" strokeLinecap="round">
        {streets.map(path => <path key={path} d={path} stroke="#1e3555" strokeWidth="36"/>)}
        {streets.map(path => <path key={path} d={path} stroke="#506889" strokeWidth="1.5" strokeDasharray="10 9"/>)}
        <path d={streets[1]} stroke="#5ce1ff" strokeWidth="2.5"/>
        {step > 0 && <path d="M327 0l-32 171M0 66L280 53l37 14M563 0l-6 190M895 263l-96-70" stroke="#5ce1ff" strokeWidth="3.5" strokeDasharray="8 7"/>}
        {step > 1 && <path d="M416 189l383 4 87 63" stroke="#ffc079" strokeWidth="24" opacity=".48"/>}
      </g>
      {cars.map(([x,y],i) => <motion.g key={i} initial={false}
        animate={{x: reduced ? 0 : step * (i % 3 + 1) * (step === 2 && i > 2 ? 5 : 9)}} transition={cinemaMove}>
        <rect x={x} y={y-4} width="23" height="8" rx="2" fill={step > 1 && i > 2 && i < 5 ? '#ffc079' : '#5ce1ff'} />
      </motion.g>)}
      <rect x="404" y="178" width="373" height="24" fill="none" stroke="#F3D98B" strokeDasharray="8 6" strokeWidth="2"/>
      <text x="426" y="153" fill="#F3D98B" fontSize="23">Target road</text>
      {step > 0 && <text x="82" y="42" fill="#5CE1FF" fontSize="21">Neighbor observations</text>}
      {step > 1 && <text x="789" y="311" fill="#FFC079" fontSize="21">Illustrative slowdown</text>}
    </svg>
    <div className="timeline" aria-label="Forecast timeline">
      <span><b>−120 s</b> History window</span><span><b>Now</b> Forecast issued</span><span className={step > 1 ? 'timeline-future' : ''}><b>+60 s</b> Target bin ends</span>
    </div>
  </div>;
}
