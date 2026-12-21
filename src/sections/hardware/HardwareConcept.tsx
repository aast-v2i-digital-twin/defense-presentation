import { useState } from 'react';
import { motion } from 'motion/react';
import { AnimatedFlow } from '../../components/AnimatedFlow';

const layers = ['Camera and status', 'Raspberry Pi 4B / 3B', 'MPU6050 and NEO-7 GPS', 'Power components and buzzer'];
export function HardwareConcept({ step }: { step: number }) {
  const [selected, setSelected] = useState(0);
  return <div className="hardware-diagram">
    {step < 2 && <div className="layers" aria-label="Illustrative four-layer enclosure">
      {layers.map((label, index) => <motion.button key={label} aria-pressed={selected === index} layout
        className={step ? 'layer-expanded' : ''} animate={{ x: step ? 0 : index * 5 }}
        onClick={() => setSelected(index)}>{label}</motion.button>)}
      <p aria-live="polite">{layers[selected]}</p>
    </div>}
    {step === 2 && <svg className="mounting" viewBox="0 0 500 108" role="img" aria-label="Illustrative in-vehicle mounting location">
      <path d="M24 89h452M100 86l40-61h200l61 61M141 27l31 59m171-59-18 59" fill="none" stroke="#9FB0CC" strokeWidth="4" />
      <rect x="262" y="67" width="47" height="18" fill="#5CE1FF" />
      <text x="207" y="56" fill="#F6EFDC" fontSize="17">Vehicle unit</text>
    </svg>}
    {step === 3 && <AnimatedFlow nodes={['Vehicle sensors', 'Raspberry Pi', 'Roadside router', 'Backend']} step={3} />}
  </div>;
}
