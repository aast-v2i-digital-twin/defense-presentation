import { motion } from 'motion/react';
import type { Scene } from '../engine/SceneContract';
export function SectionTransition({ scene }: { scene: Scene }) {
  return <motion.div className="transition-body" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
    <span className="gold-rule" />
    <h1>{scene.title}</h1>
    {scene.content.map((line) => <p key={line}>{line}</p>)}
  </motion.div>;
}
