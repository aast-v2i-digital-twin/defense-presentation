import { useState, type ChangeEvent } from 'react';

const storageKey = 'defense-local-speaker-notes-v1';

function readNotes(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(storageKey) ?? '{}'); }
  catch { return {}; }
}

export function PrivateSpeakerNotes({ sceneId }: { sceneId: string }) {
  const [notes, setNotes] = useState(readNotes);
  const [message, setMessage] = useState('');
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
    } catch { setMessage('Use a JSON object mapping scene IDs to note text.'); }
  }
  return <section className="private-notes">
    <h2>Private speaker notes</h2>
    <textarea aria-label="Private speaker notes" value={Object.hasOwn(notes, sceneId) ? notes[sceneId] : ''}
      onChange={(event) => save({ ...notes, [sceneId]: event.target.value })} placeholder="Stored in this browser" />
    <label>Import notes <input type="file" accept="application/json,.json" onChange={(event) => void importNotes(event)} /></label>
    {message && <p role="status">{message}</p>}
  </section>;
}
