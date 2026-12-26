import { useEffect, useRef, useState } from 'react';
import './camera-demo.css';

/* Measured classifier scores for this clip: [seconds, score], from crash1_col_scores.csv (4th training). */
const SCORES = [
  [0, 0.01], [0.12, 0.01], [0.23, 0.01], [0.35, 0.01], [0.47, 0.01], [0.59, 0.01], [0.7, 0.01], [0.82, 0.01], [0.94, 0.01], [1.05, 0.01],
  [1.17, 0.01], [1.29, 0.01], [1.4, 0.01], [1.52, 0.01], [1.64, 0.01], [1.76, 0.01], [1.87, 0.02], [1.99, 0.01], [2.11, 0.01], [2.22, 0.01],
  [2.34, 0.01], [2.46, 0.02], [2.58, 0.01], [2.69, 0.01], [2.81, 0.01], [2.93, 0.01], [3.04, 0.01], [3.16, 0.01], [3.28, 0.01], [3.39, 0.01],
  [3.51, 0.01], [3.63, 0.01], [3.75, 0.01], [3.86, 0.01], [3.98, 0.01], [4.1, 0.02], [4.21, 0.03], [4.33, 0.03], [4.45, 0.03], [4.56, 0.02],
  [4.68, 0.03], [4.8, 0.03], [4.92, 0.02], [5.03, 0.02], [5.15, 0.02], [5.27, 0.02], [5.38, 0.02], [5.5, 0.02], [5.62, 0.02], [5.74, 0.02],
  [5.85, 0.01], [5.97, 0.01], [6.09, 0.01], [6.2, 0.01], [6.32, 0.01], [6.44, 0.00], [6.55, 0.01], [6.67, 0.01], [6.79, 0.01], [6.91, 0.00],
  [7.02, 0.00], [7.14, 0.00], [7.26, 0.00], [7.37, 0.01], [7.49, 0.01], [7.61, 0.01], [7.73, 0.01], [7.84, 0.01], [7.96, 0.03], [8.08, 0.03],
  [8.19, 0.02], [8.31, 0.05], [8.43, 0.05], [8.54, 0.03], [8.66, 0.04], [8.78, 0.05], [8.9, 0.02], [9.01, 0.01], [9.13, 0.03], [9.25, 0.01],
  [9.36, 0.02], [9.48, 0.06], [9.6, 0.13], [9.72, 0.29], [9.83, 0.34], [9.95, 0.27], [10.07, 0.20], [10.18, 0.53], [10.3, 0.51], [10.42, 0.41],
  [10.53, 0.55], [10.65, 0.29], [10.77, 0.32], [10.89, 0.33], [11, 0.13], [11.12, 0.10], [11.24, 0.10], [11.35, 0.24], [11.47, 0.16], [11.59, 0.15],
  [11.7, 0.17], [11.82, 0.22], [11.94, 0.07], [12.06, 0.08], [12.17, 0.10], [12.29, 0.09], [12.41, 0.10], [12.52, 0.06], [12.64, 0.08], [12.76, 0.06],
  [12.88, 0.05],
];
const DURATION = 13;
const THRESHOLD = 0.77;
const PEAK = Math.max(...SCORES.map(([, score]) => score));
const px = (seconds: number) => 50 + (seconds / DURATION) * 440;
const py = (score: number) => 250 - score * 220;

/* The clip starts by itself and repeats. The score is drawn in step with the video. */
export function CameraDemo({ path, audience, preview }: { path: string; audience: boolean; preview: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [missing, setMissing] = useState(false);
  const hidden = audience || preview || missing;

  useEffect(() => {
    if (hidden) return;
    let request = 0;
    const tick = () => { setTime(video.current?.currentTime ?? 0); request = requestAnimationFrame(tick); };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [hidden]);

  if (hidden) return <div className="video-state" role="status">
    <strong>{audience ? 'Defense recording' : preview ? 'Local video scene' : 'Demo recording pending'}</strong>
    <span>{audience ? 'This recording is reserved for the defense.' : preview ? path : 'Expected local asset: ' + path}</span>
  </div>;

  const shown = SCORES.filter(([seconds]) => seconds <= time + 0.05);
  const score = shown.at(-1)?.[1] ?? 0;
  const best = Math.max(0, ...shown.map(([, value]) => value));
  return <div className="camera-demo">
    <video ref={video} src={'./' + path} autoPlay muted loop controls playsInline aria-label="The camera model running on a dashcam clip" onError={() => setMissing(true)} />
    <div className="camera-demo-side">
      <p className="camera-demo-now">Score now <strong>{score.toFixed(2)}</strong></p>
      <svg viewBox="0 0 500 290" role="img" aria-label={`Measured score over the clip. Highest ${PEAK.toFixed(2)}, below the ${THRESHOLD} alert level.`}>
        <path d="M50 30 V250 H490" fill="none" stroke="#34486A" strokeWidth="3" />
        <path d={`M50 ${py(THRESHOLD)} H490`} stroke="#FFC079" strokeWidth="3" strokeDasharray="12 8" />
        <text x="58" y={py(THRESHOLD) - 10} fontSize="22" fill="#FFC079">0.77 alert level</text>
        <text x="50" y="280" fontSize="20" fill="#9FB0CC">0 s</text><text x="490" y="280" textAnchor="end" fontSize="20" fill="#9FB0CC">13 s</text>
        <polyline points={shown.map(([seconds, value]) => `${px(seconds)},${py(value)}`).join(' ')} fill="none" stroke="#5CE1FF" strokeWidth="4" strokeLinejoin="round" />
        <circle cx={px(Math.min(time, DURATION))} cy={py(score)} r="7" fill="#5CE1FF" />
        {best === PEAK && <text x="470" y={py(PEAK) - 14} textAnchor="end" fontSize="24" fontWeight="700" fill="#F6EFDC">highest {PEAK.toFixed(2)}</text>}
      </svg>
      <ul>
        <li><i style={{ borderColor: '#7DE0A8' }} />Vehicle detected</li>
        <li><i style={{ borderColor: '#ff354c' }} />Possible collision: vehicles overlap, score 0.20 or more</li>
        <li><i style={{ borderColor: '#FFC079', borderStyle: 'dashed' }} />Alert: 0.77 in 5 of 8 frames, not reached here</li>
      </ul>
    </div>
  </div>;
}
