import type { Scene } from '../engine/SceneContract';
import { SceneFrame } from '../components/SceneFrame';

export function ProjectorMode({ scene, step, black }: { scene: Scene; step: number; black: boolean }) {
  return <main className="projector" aria-label="Projector">
    <div className="stage" inert={black}>
      <SceneFrame key={scene.id} scene={scene} step={step} />
    </div>
    {black && <div className="black-screen" role="status" aria-label="Projection blacked out" />}
  </main>;
}
