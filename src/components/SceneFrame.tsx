import { lazy, Suspense } from 'react';
import { motion } from 'motion/react';
import type { Scene } from '../engine/SceneContract';
import { sections } from '../engine/Sections';
import { UniversityBranding } from './UniversityBranding';
import { SectionTransition } from './SectionTransition';
import { EvidenceLabel } from './EvidenceLabel';
import { AnimatedFlow } from './AnimatedFlow';
import { TechnicalDiagram } from './TechnicalDiagram';
import { LocalVideo } from './LocalVideo';
import { ForecastComparison, IMUComparison } from './ComparisonChart';
import { ForecastDiagram } from '../sections/dashboard-triggering/ForecastDiagram';
import { HardwareConcept } from '../sections/hardware/HardwareConcept';

const SignalPlot = lazy(() => import('../sections/dashboard-triggering/SignalPlot'));

export function SceneFrame({ scene, step, audience = false, preview = false }: { scene: Scene; step: number; audience?: boolean; preview?: boolean }) {
  const section = sections.find(({ id }) => id === scene.section)!;
  const cover = scene.visual === 'cover';
  return <article className={`scene scene--${scene.visual}`} data-scene={scene.id}>
    <header className="scene-header">
      <UniversityBranding />
      <span>{cover ? 'AASTMT · College of Computing and Information Technology' : section.title}</span>
    </header>
    {cover ? <motion.div className="cover-body" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <p className="cover-kicker">{scene.content[1]}</p>
      <h1>{scene.title}</h1>
      <span className="gold-rule" />
      <p className="cover-subtitle">{scene.content[0]}</p>
    </motion.div> : scene.visual === 'transition' ? <SectionTransition scene={scene} /> :
      <div className="scene-body">
        <div className="scene-heading"><h1>{scene.title}</h1>{scene.visual !== 'video' && <EvidenceLabel evidence={scene.evidence} />}</div>
        <div className="scene-detail">
          <SceneVisual scene={scene} step={step} audience={audience} preview={preview} />
          {scene.visual !== 'video' && <div className="scene-copy">
            {scene.content.map((line) => <p key={line}>{line}</p>)}
          </div>}
        </div>
      </div>}
    <footer className="scene-footer">
      <span>{cover ? 'Graduation Project · CCIT' : scene.owner}</span>
      {scene.steps.length > 0 && <span>{step === 0 ? 'Overview' : scene.steps[step - 1]} <span className="step-count">{step}/{scene.steps.length}</span></span>}
      {scene.placeholder && scene.visual !== 'video' && <span>Foundation preview</span>}
    </footer>
  </article>;
}

function SceneVisual({ scene, step, audience, preview }: { scene: Scene; step: number; audience: boolean; preview: boolean }) {
  switch (scene.visual) {
    case 'road': return <TechnicalDiagram step={step} />;
    case 'flow': return <AnimatedFlow nodes={scene.diagram ?? []} step={step} />;
    case 'forecast': return <ForecastDiagram step={step} />;
    case 'signal': return preview ? <div className="video-state">Interactive IMU signal</div> : <Suspense fallback={<p role="status">Loading signal plot…</p>}><SignalPlot /></Suspense>;
    case 'forecast-results': return <ForecastComparison />;
    case 'imu-results': return <IMUComparison />;
    case 'video': return <LocalVideo path={scene.assets[0].path} audience={audience} preview={preview} />;
    case 'hardware': return <HardwareConcept step={step} />;
    default: return null;
  }
}
