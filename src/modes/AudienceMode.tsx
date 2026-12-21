import { useEffect, useState } from 'react';
import { SceneFrame } from '../components/SceneFrame';
import { fromHash, move, type Direction, type Position } from '../engine/Navigation';
import { scenes } from '../engine/SceneRegistry';

export function AudienceMode() {
  const [position, setPosition] = useState(() => fromHash(scenes, location.hash.slice(1)));
  const scene = scenes[position.index];
  useEffect(() => {
    function followHash() {
      setPosition(fromHash(scenes, location.hash.slice(1)));
    }
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, []);
  function go(next: Position) {
    location.hash = scenes[next.index].id + '/' + next.step;
    if (next.index !== position.index) window.scrollTo(0, 0);
  }
  function navigate(direction: Direction, wholeScene = false) {
    go(move(scenes, position, direction, wholeScene));
  }
  return <main className="audience">
    <header className="audience-nav">
      <label>Scene <select value={position.index} onChange={(event) => go({ index: Number(event.target.value), step: 0 })}>
        {scenes.map(({ id, title }, index) => <option key={id} value={index}>{title}</option>)}
      </select></label>
      <div className="button-row">
        <button disabled={position.index === 0} onClick={() => navigate(-1, true)}>Previous scene</button>
        <button disabled={position.index === scenes.length - 1} onClick={() => navigate(1, true)}>Next scene</button>
      </div>
    </header>
    <SceneFrame key={scene.id} scene={scene} step={position.step} audience />
    {scene.steps.length > 0 && <nav aria-label="Diagram steps" className="audience-steps button-row">
      <button disabled={position.step === 0} onClick={() => navigate(-1)}>Back step</button>
      <button disabled={position.step === scene.steps.length} onClick={() => navigate(1)}>Next step</button>
    </nav>}
  </main>;
}
