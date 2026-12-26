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
import { DigitalTwinFilm } from '../sections/dashboard-triggering/DigitalTwinFilm';
import { HardwareConcept } from '../sections/hardware/HardwareConcept';
import { HardwareComponentsSlide } from '../sections/hardware/HardwareComponentsSlide';
import { EndToEndInteraction } from '../sections/hardware/EndToEndInteraction';
import { SensorToBackend } from '../sections/hardware/SensorToBackend';
import { Conclusion } from '../sections/future-work/Conclusion';
import { FutureDirections, Limitations } from '../sections/future-work/FutureWork';
import { CoverArtwork } from '../sections/introduction/CoverArtwork';
import { IntroFilm } from '../sections/introduction/IntroFilm';
import { Architecture } from '../sections/introduction/Architecture';
import { AuthenticationExhibit } from '../sections/simulation/AuthenticationExhibit';
import { NetworkFigures } from '../sections/evaluation-network/NetworkFigures';
import { DatasetScene } from '../sections/simulation/DatasetScene';
import { SimulationSetup } from '../sections/simulation/SimulationSetup';
import { CameraDemo } from '../sections/camera/CameraDemo';
import { CameraModel } from '../sections/camera/CameraModel';
import { CameraMetrics, ClipScores } from '../sections/evaluation-camera/CameraResults';
import { DataLimits } from '../sections/evaluation-camera/DataLimits';
import { VoteExhibit } from '../sections/consensus/VoteExhibit';
import { ProtocolExhibit } from '../sections/protocols/ProtocolExhibit';
import { OperatingPhasesFilm } from '../sections/protocols/OperatingPhasesFilm';
import { CryptoMotivationExhibit } from '../sections/protocols/CryptoMotivationExhibit';
import { RehearsalImage } from './RehearsalImage';

const SignalPlot = lazy(() => import('../sections/dashboard-triggering/SignalPlot'));

export function SceneFrame({ scene, step, audience = false, preview = false }: { scene: Scene; step: number; audience?: boolean; preview?: boolean }) {
  const section = sections.find(({ id }) => id === scene.section)!;
  const cover = scene.visual === 'cover';
  return <article className={`scene scene--${scene.visual}`} data-scene={scene.id}>
    {cover && <CoverArtwork />}
    <header className="scene-header">
      <UniversityBranding />
      <span>{cover ? 'AASTMT · College of Computing and Information Technology' : scene.topic ?? section.title}</span>
    </header>
    {cover ? <motion.div className="cover-body" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <p className="cover-kicker">{scene.content[1]}</p>
      <h1>{scene.title}</h1>
      <span className="gold-rule" />
      <p className="cover-subtitle">{scene.content[0]}</p>
    </motion.div> : scene.visual === 'transition' ? <SectionTransition scene={scene} /> :
      <div className="scene-body">
        <div className="scene-heading"><h1>{scene.title}</h1>
          <div className="scene-status">{scene.provisional && <span className="evidence">Provisional</span>}
            {scene.visual !== 'video' && <EvidenceLabel evidence={scene.evidence} />}</div>
        </div>
        <div className="scene-detail">
          <SceneVisual scene={scene} step={step} audience={audience} preview={preview} />
          {!['video', 'phases', 'directions', 'authentication', 'simulation-map', 'network-results', 'forecast', 'signal', 'votes', 'protocol', 'limitations', 'crypto-motivation'].includes(scene.visual) &&
            !(scene.visual === 'architecture' && scene.section === 'dashboard') && <div className="scene-copy">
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
    case 'intro-film': return <IntroFilm id={scene.id} audience={audience} preview={preview} />;
    case 'road': return <TechnicalDiagram step={step} />;
    case 'flow': return scene.id === 'hardware-link'
      ? <EndToEndInteraction step={step} audience={audience} preview={preview} />
      : <AnimatedFlow nodes={scene.diagram ?? []} step={step} />;
    case 'forecast': return <ForecastDiagram step={step} audience={audience} preview={preview} />;
    case 'signal': return preview ? <div className="video-state">Interactive IMU signal</div> : <Suspense fallback={<p role="status">Loading signal plot…</p>}><SignalPlot step={step} audience={audience} preview={preview} /></Suspense>;
    case 'forecast-results': return <ForecastComparison />;
    case 'imu-results': return <IMUComparison />;
    case 'video': return scene.id === 'camera-demo' ? <CameraDemo path={scene.assets[0].path} audience={audience} preview={preview} /> : <LocalVideo path={scene.assets[0].path} audience={audience} preview={preview} />;
    case 'hardware': return <HardwareConcept step={step} audience={audience} preview={preview} />;
    case 'hardware-components': return <HardwareComponentsSlide step={step} audience={audience} preview={preview} />;
    case 'architecture': return scene.section === 'dashboard'
      ? <DigitalTwinFilm step={step} audience={audience} preview={preview} />
      : <Architecture step={step} dashboard={false} />;
    case 'authentication': return <AuthenticationExhibit step={step} audience={audience} preview={preview} />;
    case 'network-results': return <NetworkFigures key={step} step={step} audience={audience} />;
    case 'votes': return <VoteExhibit step={step} audience={audience} preview={preview} />;
    case 'protocol': return <ProtocolExhibit audience={audience} preview={preview} />;
    case 'crypto-motivation': return <CryptoMotivationExhibit audience={audience} preview={preview} />;
    case 'camera-model': return <CameraModel id={scene.id} />;
    case 'camera-metrics': return <CameraMetrics />;
    case 'conclusion': return <Conclusion />;
    case 'camera-clips': return <figure className="source-still">
      <RehearsalImage file="camera-clips.png" alt="Original camera experiment score traces for three road clips" audience={audience}
        fallback={<ClipScores />} />
    </figure>;
    case 'simulation-map': return scene.id === 'simulation-dataset' ? <DatasetScene preview={preview} /> : <SimulationSetup step={step} audience={audience} preview={preview} />;
    case 'camera-data': return <DataLimits />;
    case 'phases': return <OperatingPhasesFilm step={step} audience={audience} preview={preview} />;
    case 'directions': return <FutureDirections lines={scene.content} step={step} />;
    case 'limitations': return <Limitations />;
    case 'hardware-link': return <SensorToBackend step={step} />;
    default: return null;
  }
}
