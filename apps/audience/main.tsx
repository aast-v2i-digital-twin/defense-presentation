import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import { AudienceMode } from '../../src/modes/AudienceMode';
import '../../src/design/index.css';
import '../../src/design/audience.css';

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user"><AudienceMode /></MotionConfig>,
);
