import { motion } from 'motion/react';

export function AnimatedFlow({ nodes, step }: { nodes: string[]; step: number }) {
  return <ol className="flow" aria-label="Data flow">
    {nodes.map((label, index) => <li key={label} className={index <= step ? 'flow-active' : ''} aria-current={index === step ? 'step' : undefined}>
      <span className="flow-marker">{index === step && <motion.i key={step} initial={{ scale: 0.4 }} animate={{ scale: 1 }} />}</span>
      {index === step - 1 && <span className="flow-link" aria-hidden="true">
        <motion.i initial={{ left: '0%', opacity: 0 }} animate={{ left: '100%', opacity: [0, 1, 1, 0] }} transition={{ duration: 0.65 }} />
      </span>}
      <span>{label}</span>
    </li>)}
  </ol>;
}
