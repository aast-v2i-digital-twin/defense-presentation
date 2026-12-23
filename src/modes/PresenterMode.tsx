import { useEffect, useState } from 'react';
import { SceneFrame } from '../components/SceneFrame';
import { scenes } from '../engine/SceneRegistry';
import { sections } from '../engine/Sections';
import type { Direction, Position } from '../engine/Navigation';
import { formatTime, readClock, readSpeakerMs, type ClockState } from '../engine/Timing';
import { PrivateSpeakerNotes } from './PrivateSpeakerNotes';

interface Props {
  position: Position;
  clock: ClockState;
  black: boolean;
  replayNonce: number;
  navigate: (direction: Direction, scene?: boolean) => void;
  jump: (index: number) => void;
  replay: () => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  toggleBlack: () => void;
}

export function PresenterMode({
  position,
  clock,
  black,
  replayNonce,
  navigate,
  jump,
  replay,
  toggleTimer,
  resetTimer,
  toggleBlack,
}: Props) {
  const [now, setNow] = useState(Date.now);
  const [expandedNotes, setExpandedNotes] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, []);

  const current = scenes[position.index];
  const next = scenes[position.index + 1];
  const handover = scenes.slice(position.index + 1).find((scene) => scene.owner !== current.owner);
  const section = sections.find(({ id }) => id === current.section)!;
  const speakerBudgetSeconds = section.speakers[current.owner] ?? section.seconds;
  const elapsed = readClock(clock, now);
  const speakerMs = readSpeakerMs(clock, now);
  const stepLabel = current.steps.length > 0
    ? `${position.step === 0 ? 'Overview' : current.steps[position.step - 1]} (${position.step}/${current.steps.length})`
    : 'Single beat';

  return (
    <main className={`presenter ${expandedNotes ? 'presenter--expanded' : ''}`} data-expanded={expandedNotes}>
      <header className="presenter-header">
        <div className="presenter-identity">
          <h1>Presenter console</h1>
          <p>{section.title} · {current.owner} · Scene {position.index + 1}/{scenes.length}</p>
        </div>
        <div className="button-row">
          <button type="button" onClick={replay}>Replay scene</button>
          <button type="button" aria-pressed={black} onClick={toggleBlack}>
            {black ? 'Restore projection' : 'Black screen'}
          </button>
          <a className="button button--primary" href={`#projector/${current.id}/${position.step}`} target="defense-projector">
            Open projector window
          </a>
        </div>
      </header>

      <section className="presenter-timing" aria-label="Presentation timers">
        <div className="timer-block">
          <span>Overall</span>
          <strong>{formatTime(elapsed.overallMs)} / 36:00</strong>
        </div>
        <div className="timer-block">
          <span>Section</span>
          <strong className={elapsed.sectionMs > section.seconds * 1000 ? 'warning' : ''}>
            {formatTime(elapsed.sectionMs)} / {formatTime(section.seconds * 1000)}
          </strong>
        </div>
        <div className="timer-block">
          <span>Speaker ({current.owner})</span>
          <strong className={speakerMs > speakerBudgetSeconds * 1000 ? 'warning' : ''}>
            {formatTime(speakerMs)} / {formatTime(speakerBudgetSeconds * 1000)}
          </strong>
        </div>
        <div className="timer-block timer-block--handover">
          <span>Next speaker</span>
          <strong>{handover ? `${handover.owner} · ${handover.title}` : 'Final speaker'}</strong>
        </div>
        <div className="button-row">
          <button type="button" onClick={toggleTimer}>
            {clock.runningSince === null ? 'Start timers' : 'Pause timers'}
          </button>
          <button type="button" onClick={resetTimer}>Reset timers</button>
        </div>
      </section>

      <div className="presenter-workspace">
        <PrivateSpeakerNotes
          sceneId={current.id}
          sceneTitle={current.title}
          speaker={current.owner}
          stepLabel={stepLabel}
          plannedSeconds={current.seconds}
          expanded={expandedNotes}
          onToggleExpanded={() => setExpandedNotes((prev) => !prev)}
        />

        {!expandedNotes && (
          <aside className="presenter-side" aria-label="Scene previews">
            <div className="presenter-previews">
              <section className="preview-card">
                <div className="preview-card-head">
                  <h2>Current · {current.seconds}s planned</h2>
                  <span>{stepLabel}</span>
                </div>
                <div className="stage" inert>
                  <SceneFrame key={`${current.id}-${replayNonce}`} scene={current} step={position.step} preview />
                </div>
              </section>
              <section className="preview-card">
                <div className="preview-card-head">
                  <h2>
                    Next scene{next && next.owner !== current.owner ? ' · Handover to ' + next.owner : ''}
                  </h2>
                  {next && <span>{next.title}</span>}
                </div>
                {next ? (
                  <div className="stage" inert>
                    <SceneFrame key={next.id} scene={next} step={0} preview />
                  </div>
                ) : (
                  <p className="preview-end">End of presentation</p>
                )}
              </section>
            </div>
          </aside>
        )}
      </div>

      <nav className="button-row presenter-nav" aria-label="Presentation navigation">
        <button type="button" onClick={() => navigate(-1, true)}>Previous scene</button>
        <button type="button" onClick={() => navigate(-1)}>Back step</button>
        <button type="button" onClick={() => navigate(1)}>Advance step</button>
        <button type="button" onClick={() => navigate(1, true)}>Next scene</button>
        <label className="presenter-jump">
          <span>Jump to scene</span>
          <select value={position.index} onChange={(event) => jump(Number(event.target.value))}>
            {scenes.map((scene, index) => (
              <option key={scene.id} value={index}>
                {index + 1}. {scene.title} ({scene.owner})
              </option>
            ))}
          </select>
        </label>
      </nav>
    </main>
  );
}
