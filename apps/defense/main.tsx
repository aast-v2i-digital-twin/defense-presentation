import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import { PresentationController } from '../../src/engine/PresentationController';
import '../../src/design/index.css';

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user"><PresentationController /></MotionConfig>,
);
