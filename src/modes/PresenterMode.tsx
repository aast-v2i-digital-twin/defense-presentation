import { useEffect, useState } from 'react';
import { SceneFrame } from '../components/SceneFrame';
import { scenes } from '../engine/SceneRegistry';
import { sections } from '../engine/Sections';
import type { Direction, Position } from '../engine/Navigation';
import { formatTime, readClock, type ClockState } from '../engine/Timing';
import { PrivateSpeakerNotes } from './PrivateSpeakerNotes';

interface Props {
  position: Position;
  clock: ClockState;
  black: boolean;
  navigate: (direction: Direction, scene?: boolean) => void;
  jump: (index: number) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  toggleBlack: () => void;
}

export function PresenterMode({ position, clock, black, navigate, jump, toggleTimer, resetTimer, toggleBlack }: Props) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);
  const current = scenes[position.index];
  const next = scenes[position.index + 1];
  const handover = scenes.slice(position.index + 1).find((scene) => scene.owner !== current.owner);
  const section = sections.find(({ id }) => id === current.section)!;
  const elapsed = readClock(clock, now);

  return <main className="presenter">
    <header className="presenter-header">
      <div><h1>Presenter console</h1><p>{section.title} · {current.owner}</p></div>
      <a className="button" href={`#projector/${current.id}/${position.step}`} target="defense-projector">Open projector window</a>
    </header>
    <div className="presenter-timing">
      <div><span>Overall</span><strong>{formatTime(elapsed.overallMs)} / 36:00</strong></div>
      <div><span>Section</span><strong className={elapsed.sectionMs > section.seconds * 1000 ? 'warning' : ''}>{formatTime(elapsed.sectionMs)} / {formatTime(section.seconds * 1000)}</strong></div>
      <div><span>Next speaker</span><strong>{handover ? handover.owner + ' · ' + handover.title : 'Final speaker'}</strong></div>
      <div className="button-row"><button onClick={toggleTimer}>{clock.runningSince === null ? 'Start timers' : 'Pause timers'}</button><button onClick={resetTimer}>Reset timers</button></div>
    </div>
    <div className="presenter-previews">
      <section><h2>Current · {current.seconds}s planned</h2><div className="stage" inert><SceneFrame key={current.id} scene={current} step={position.step} preview /></div></section>
      <section><h2>Next scene{next && next.owner !== current.owner ? ' · Handover to ' + next.owner : ''}</h2>
        {next ? <div className="stage" inert><SceneFrame key={next.id} scene={next} step={0} preview /></div> : <p>End of presentation</p>}</section>
    </div>
    <div className="button-row presenter-nav">
      <button onClick={() => navigate(-1, true)}>Previous scene</button><button onClick={() => navigate(-1)}>Back step</button>
      <button onClick={() => navigate(1)}>Advance step</button><button onClick={() => navigate(1, true)}>Next scene</button>
      <button aria-pressed={black} onClick={toggleBlack}>{black ? 'Restore projection' : 'Black screen'}</button>
      <label>Jump to scene <select value={position.index} onChange={(event) => jump(Number(event.target.value))}>
        {scenes.map((scene, index) => <option key={scene.id} value={index}>{scene.title}</option>)}
      </select></label>
    </div>
    <PrivateSpeakerNotes sceneId={current.id} />
  </main>;
}
