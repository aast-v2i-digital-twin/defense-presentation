import { useEffect, useState, type ChangeEvent } from 'react';

const storageKey = 'defense-local-speaker-notes-v1';
const fontSizeKey = 'defense-local-speaker-notes-font-v1';
const MIN_FONT = 16;
const MAX_FONT = 34;
const DEFAULT_FONT = 20;

function readNotes(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(storageKey) ?? '{}'); }
  catch { return {}; }
}

function readFontSize(): number {
  try {
    const parsed = Number(localStorage.getItem(fontSizeKey));
    return Number.isFinite(parsed) && parsed >= MIN_FONT && parsed <= MAX_FONT ? parsed : DEFAULT_FONT;
  } catch {
    return DEFAULT_FONT;
  }
}

interface Props {
  sceneId: string;
  sceneTitle: string;
  speaker: string;
  stepLabel: string;
  plannedSeconds: number;
  expanded: boolean;
  onToggleExpanded: () => void;
}

export function PrivateSpeakerNotes({
  sceneId,
  sceneTitle,
  speaker,
  stepLabel,
  plannedSeconds,
  expanded,
  onToggleExpanded,
}: Props) {
  const [notes, setNotes] = useState(readNotes);
  const [fontSize, setFontSize] = useState(readFontSize);
  const [message, setMessage] = useState('');

  useEffect(() => {
    try { localStorage.setItem(fontSizeKey, String(fontSize)); }
    catch { /* local preference optional */ }
  }, [fontSize]);

  function save(next: Record<string, string>) {
    setNotes(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setMessage(''); }
    catch { setMessage('Browser storage unavailable. Notes are held for this session.'); }
  }

  async function importNotes(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!data || typeof data !== 'object' || Array.isArray(data) || Object.values(data).some((value) => typeof value !== 'string')) {
        throw new Error('Invalid notes');
      }
      save({ ...notes, ...data });
      setMessage('Imported local speaker notes.');
    } catch { setMessage('Use a JSON object mapping scene IDs to note text.'); }
  }

  function exportNotes() {
    const blob = new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'speaker-notes.private.json';
    link.click();
    URL.revokeObjectURL(url);
    setMessage('Exported local speaker notes.');
  }

  const adjustFont = (delta: number) => {
    setFontSize((prev) => Math.max(MIN_FONT, Math.min(MAX_FONT, prev + delta)));
  };

  const currentNote = Object.hasOwn(notes, sceneId) ? notes[sceneId] : '';

  return (
    <section className={`private-notes ${expanded ? 'private-notes--expanded' : ''}`} aria-label="Private speaker notes panel">
      <div className="notes-toolbar">
        <div className="notes-heading">
          <h2>Private speaker notes</h2>
          <p className="notes-scene-meta">
            <strong>{sceneTitle}</strong> · {speaker} · {plannedSeconds}s planned · {stepLabel}
          </p>
        </div>
        <div className="notes-controls">
          <div className="notes-font-group" role="group" aria-label="Note font size">
            <button
              type="button"
              onClick={() => adjustFont(-2)}
              disabled={fontSize <= MIN_FONT}
              aria-label="Decrease note font size"
            >
              A−
            </button>
            <span className="notes-font-readout" aria-live="polite">{fontSize}px</span>
            <button
              type="button"
              onClick={() => adjustFont(2)}
              disabled={fontSize >= MAX_FONT}
              aria-label="Increase note font size"
            >
              A+
            </button>
          </div>
          <button
            type="button"
            aria-pressed={expanded}
            onClick={onToggleExpanded}
            className="notes-expand-btn"
          >
            {expanded ? 'Exit expanded notes' : 'Expand notes'}
          </button>
        </div>
      </div>

      <div className="notes-editor-wrap">
        <textarea
          aria-label="Private speaker notes"
          className="notes-textarea"
          style={{ fontSize: `${fontSize}px` }}
          value={currentNote}
          onChange={(event) => save({ ...notes, [sceneId]: event.target.value })}
          placeholder="Type or import local speaker notes for this scene. Stored only in this browser — never synced to the projector or deployed publicly."
          spellCheck
        />
      </div>

      <div className="notes-footer">
        <div className="notes-io">
          <label className="notes-file-btn">
            Import notes
            <input type="file" accept="application/json,.json" onChange={(event) => void importNotes(event)} />
          </label>
          <button type="button" onClick={exportNotes}>Export notes</button>
          <span className="notes-local-badge">Local browser storage only</span>
        </div>
        {message && <p className="notes-status" role="status">{message}</p>}
      </div>
    </section>
  );
}
