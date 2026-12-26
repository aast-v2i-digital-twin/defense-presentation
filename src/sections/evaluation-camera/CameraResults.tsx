import { motion, useReducedMotion } from 'motion/react';
import { MetricCard } from '../../components/MetricCard';
import { cinemaMove } from '../../components/cinematicMotion';
import './camera-results.css';

/* Values come from CONTENT_LOCK.md (5,107 test samples at threshold 0.77). */
const METRICS = [
  { name: 'Precision', value: 82.5 },
  { name: 'Accuracy', value: 75.5 },
  { name: 'F1', value: 33.9 },
  { name: 'Recall', value: 21.3 },
  { name: 'False alarms', value: 1.9 },
];
const CLIPS = [0.55, 0.44, 0.15];
const THRESHOLD = 0.77;

type Row = { name: string; width: number; label: string; selected?: boolean };

function Bars({ caption, ticks, rows, threshold }: { caption: string; ticks: string[]; rows: Row[]; threshold?: number }) {
  const reduced = Boolean(useReducedMotion());
  return <figure className="bars camera-bars">
    <figcaption>{caption}</figcaption>
    <div className="bar-row" aria-hidden="true"><div className="axis">{ticks.map((tick) => <span key={tick}>{tick}</span>)}</div></div>
    {rows.map((row, i) => <div className={'bar-row' + (row.selected ? ' bar-selected' : '')} key={row.name}>
      <span>{row.name}</span>
      <div className="bar-track">
        <motion.div aria-hidden="true" className="bar-fill" style={{ width: row.width + '%', originX: 0 }}
          initial={reduced ? false : { scaleX: 0 }} animate={{ scaleX: 1 }}
          transition={reduced ? { duration: 0 } : { ...cinemaMove, delay: i * 0.08 }} />
        {threshold !== undefined && <i className="bar-threshold" style={{ left: threshold + '%' }} />}
      </div>
      <strong>{row.label}</strong>
    </div>)}
  </figure>;
}

export function CameraMetrics() {
  return <div className="results-grid">
    <Bars caption="Camera model at threshold 0.77 · zero-based axis" ticks={['0', '20', '40', '60', '80', '100%']}
      rows={METRICS.map((m) => ({ name: m.name, width: m.value, label: m.value.toFixed(1) + '%', selected: m.name === 'Precision' }))} />
    <div className="result-details">
      <MetricCard value="1.9%" label="false alarms" />
      <p>AUC <strong>0.733</strong> with one frame → <strong>0.782</strong> with two frames</p>
      <p><strong>5,107</strong> test samples from public dashcam datasets</p>
      <p>High precision comes with low recall. Project footage is still to be collected.</p>
    </div>
  </div>;
}

export function ClipScores() {
  return <div className="results-grid">
    <Bars caption="Highest score in each source clip · dashed line = 0.77 threshold" ticks={['0', '0.2', '0.4', '0.6', '0.8', '1.0']}
      threshold={THRESHOLD * 100}
      rows={CLIPS.map((score, i) => ({ name: 'Clip ' + (i + 1), width: score * 100, label: score.toFixed(2) }))} />
    <div className="result-details">
      <MetricCard value="0 of 3" label="clips reached the threshold" />
      <p>No alert would have been raised on these three clips.</p>
    </div>
  </div>;
}
