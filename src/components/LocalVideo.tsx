import { useRef, useState } from 'react';

export function LocalVideo({ path, audience = false, preview = false, startAt = 0 }: { path: string; audience?: boolean; preview?: boolean; startAt?: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [error, setError] = useState('');
  if (audience || preview || status === 'missing') {
    return <div className="video-state" role="status">
      <strong>{audience ? 'Defense recording' : preview ? 'Local video scene' : 'Demo recording pending'}</strong>
      <span>{audience ? 'This recording is reserved for the defense.' : preview ? path : 'Expected local asset: ' + path}</span>
    </div>;
  }
  return <div className="video-panel">
    {status === 'loading' && <p role="status">Checking for local recording…</p>}
    <video ref={video} controls playsInline preload="metadata" aria-label="Local demonstration recording"
      src={'./' + path} onLoadedMetadata={(event) => {
        event.currentTarget.currentTime = Math.min(startAt, event.currentTarget.duration || startAt);
        setStatus('ready');
      }} onError={() => setStatus('missing')} />
    {status === 'ready' && <div className="button-row">
      <button onClick={() => void video.current?.play().catch(() => setError('Playback could not start.'))}>Play</button>
      <button onClick={() => video.current?.pause()}>Pause</button>
      <button onClick={() => {
        if (!video.current) return;
        video.current.currentTime = startAt;
        void video.current.play().catch(() => setError('Playback could not restart.'));
      }}>Replay</button>
      <button onClick={() => void video.current?.requestFullscreen?.().catch(() => setError('Video fullscreen is unavailable.'))}>Video fullscreen</button>
    </div>}
    {error && <p role="status">{error}</p>}
  </div>;
}
