import { SceneFrame } from '../components/SceneFrame';
import type { Direction, Position } from '../engine/Navigation';
import { scenes } from '../engine/SceneRegistry';
import { sections } from '../engine/Sections';

interface Props {
  position: Position;
  go: (next: Position) => void;
  navigate: (direction: Direction, wholeScene?: boolean) => void;
}

export function PresentationExplorer({ position, go, navigate }: Props) {
  const scene = scenes[position.index];

  return (
    <section className="explorer-wrap" aria-label="Approved presentation explorer">
      <header className="audience-nav">
        <label>
          <span>Scene</span>
          <select value={position.index} onChange={(event) => go({ index: Number(event.target.value), step: 0 })}>
            {sections.map((section) => (
              <optgroup key={section.id} label={section.title}>
                {scenes.map((item, index) => (
                  item.section === section.id
                    ? <option key={item.id} value={index}>{item.title} ({item.owner})</option>
                    : null
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="button-row">
          <button type="button" disabled={position.index === 0} onClick={() => navigate(-1, true)}>
            Previous scene
          </button>
          <button type="button" disabled={position.index === scenes.length - 1} onClick={() => navigate(1, true)}>
            Next scene
          </button>
        </div>
      </header>

      <SceneFrame key={scene.id} scene={scene} step={position.step} audience />

      {scene.steps.length > 0 && (
        <nav aria-label="Diagram steps" className="audience-steps button-row">
          <button type="button" disabled={position.step === 0} onClick={() => navigate(-1)}>
            Back step
          </button>
          <button type="button" disabled={position.step === scene.steps.length} onClick={() => navigate(1)}>
            Next step
          </button>
        </nav>
      )}
    </section>
  );
}
