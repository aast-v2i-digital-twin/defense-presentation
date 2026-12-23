import type { Scene } from '../engine/SceneContract';
import { SceneFrame } from '../components/SceneFrame';

export function ProjectorMode({ scene, step, black, replayNonce = 0 }: { scene: Scene; step: number; black: boolean; replayNonce?: number }) {
  return <main className="projector" aria-label="Projector">
    <div className="stage" inert={black}>
      <SceneFrame key={`${scene.id}-${replayNonce}`} scene={scene} step={step} />
    </div>
    {black && <div className="black-screen" role="status" aria-label="Projection blacked out" />}
  </main>;
}
