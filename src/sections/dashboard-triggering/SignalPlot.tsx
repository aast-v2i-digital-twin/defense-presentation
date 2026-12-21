import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cinemaEase } from '../../components/cinematicMotion';
import './dashboard.css';

const THRESHOLD = 0.717;
const SAMPLE_COUNT = 601; // 0.00 s to 6.00 s at 100 Hz
const FILM_DURATION = 16.0;
const FILM_LOOP = 18.2;

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

const STEP_TIMES = [2.2, 5.8, 10.6, 13.8] as const;

export default function SignalPlot({ step, audience = false, preview = false }: { step: number; audience?: boolean; preview?: boolean }) {
  const reduced = Boolean(useReducedMotion());
  const [event, setEvent] = useState(true);
  const [time, setTime] = useState<number>(() => (reduced || preview ? STEP_TIMES[Math.min(3, step)] ?? 13.8 : STEP_TIMES[Math.min(3, step)] ?? 0));
  const [playing, setPlaying] = useState(() => !reduced && !preview);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    const idx = Math.min(3, Math.max(0, step));
    if (reduced || preview) {
      setTime(STEP_TIMES[idx]);
      setPlaying(false);
    } else {
      setTime(idx === 0 ? 0 : STEP_TIMES[idx] - 1.2);
      setPlaying(true);
    }
  }, [step, reduced, preview]);

  useEffect(() => {
    if (!playing || reduced || preview) {
      lastRef.current = null;
      return;
    }
    let raf = 0;
    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = Math.min(0.08, (now - lastRef.current) / 1000);
      lastRef.current = now;
      setTime((prev) => (prev + dt >= FILM_LOOP ? 0 : prev + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reduced, preview]);

  // Generate 100 Hz synthetic acceleration magnitude series + 5-sample moving average
  const { raw, avg, triggerIdx } = useMemo(() => {
    const r = Array.from({ length: SAMPLE_COUNT }, (_, i) => {
      const normal = 0.25 + 0.032 * Math.sin(i * 0.085) + 0.024 * Math.sin(i * 1.45);
      const spike = event ? 0.64 * Math.exp(-(((i - 245) / 18) ** 2)) : 0;
      return +(normal + spike).toFixed(3);
    });
    const a = r.map((_, i) => {
      const win = r.slice(Math.max(0, i - 4), i + 1);
      return +(win.reduce((s, v) => s + v, 0) / win.length).toFixed(3);
    });
    const trig = a.findIndex((val) => val >= THRESHOLD);
    return { raw: r, avg: a, triggerIdx: trig };
  }, [event]);

  const t = Math.min(time, FILM_DURATION);
  // Map film time (0..16s) to signal seconds (0..6s)
  const signalSec = reduced || preview ? 6.0 : clamp01(t / 13.8) * 6.0;
  const visibleCount = Math.max(8, Math.min(SAMPLE_COUNT, Math.floor(signalSec * 100) + 1));

  const showAvg = t >= 4.2 || step >= 1 || reduced;
  const showThreshold = t >= 6.4 || step >= 2 || reduced;
  const triggered = event && triggerIdx >= 0 && visibleCount > triggerIdx && showThreshold;
  const cooldownProgress = triggered ? clamp01((signalSec - triggerIdx / 100) / 2.0) : 0;
  const sentToCamera = triggered && (t >= 12.2 || step >= 3 || reduced);

  const curVal = (showAvg ? avg : raw)[visibleCount - 1] ?? 0.25;
  const joltOffset = event && Math.abs(signalSec - 2.45) < 0.35 && !reduced ? Math.sin(signalSec * 48) * 5 : 0;

  // Chart SVG coordinate helpers (viewBox 1200 x 245, keeping bottom clear for caption bar)
  const plotLeft = 72;
  const plotRight = 1140;
  const plotTop = 22;
  const plotBottom = 166;
  const xFor = (idx: number) => plotLeft + (idx / 600) * (plotRight - plotLeft);
  const yFor = (g: number) => plotBottom - clamp01(g) * (plotBottom - plotTop);

  const rawPath = useMemo(() => {
    let d = '';
    for (let i = 0; i < visibleCount; i += 2) {
      d += `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(raw[i]).toFixed(1)} `;
    }
    return d;
  }, [raw, visibleCount]);

  const avgPath = useMemo(() => {
    let d = '';
    for (let i = 0; i < visibleCount; i += 2) {
      d += `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(avg[i]).toFixed(1)} `;
    }
    return d;
  }, [avg, visibleCount]);

  const statusLabel = !event
    ? 'Below 0.717 g threshold'
    : sentToCamera
      ? 'Candidate → Camera review'
      : triggered
        ? '0.717 g crossed · 2 s cooldown'
        : showAvg
          ? '5-sample moving average'
          : '100 Hz IMU sampling';

  const caption = !event
    ? 'Ordinary road motion stays below 0.717 g — deterministic rule stays quiet, no false trigger.'
    : sentToCamera
      ? 'Deterministic rule forwards a candidate event to camera review (does not independently confirm a crash).'
      : triggered
        ? 'Five-sample mean crosses ~0.717 g, firing a candidate trigger and starting a 2-second cooldown.'
        : 'MPU6050 samples acceleration magnitude at 100 Hz and averages five successive samples.';

  const chartAriaLabel = !event
    ? 'Illustrative ordinary movement below the threshold'
    : triggered
      ? 'Illustrative signal crossing the 0.717 g threshold followed by a two-second cooldown'
      : 'Illustrative acceleration signal';

  const carX = 160 + clamp01(signalSec / 6.0) * 440;

  return (
    <div className="omar-film">
      <div className="omar-stage omar-stage--imu">
        <div className="omar-hud-top">
          <div className="omar-beat-pill">
            <b>IMU</b>
            <span>Deterministic rule · Not a neural network</span>
          </div>
          <span className="omar-tag">100 Hz · 5-sample mean · 0.717 g · 2 s cooldown · Illustrative</span>
        </div>

        {/* TOP HALF: Synchronized Vehicle + MPU6050 Sensor + Camera Review Handoff */}
        <svg
          className="omar-canvas"
          viewBox="0 0 1200 220"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Synchronized vehicle movement with mounted IMU sensor and camera review handoff"
        >
          {/* Roadway */}
          <line x1="40" y1="168" x2="860" y2="168" stroke="#2D4B77" strokeWidth="3" />
          <line x1="40" y1="184" x2="860" y2="184" stroke="#4D6C9A" strokeWidth="1.5" strokeDasharray="14 14" />

          {/* Moving Vehicle with mounted IMU sensor glow */}
          <motion.g
            animate={{ x: carX, y: joltOffset }}
            transition={reduced ? { duration: 0 } : { duration: 0.12, ease: cinemaEase }}
          >
            {/* Chassis */}
            <path
              d="M -68 152 V 126 L -44 116 L -14 86 H 52 L 80 114 L 112 126 V 152 Z"
              fill="#153254"
              stroke={triggered ? '#FF7988' : '#5CE1FF'}
              strokeWidth="2.4"
            />
            <path d="M -22 114 L -2 94 H 42 L 60 114 Z" fill="#071022" />
            <circle cx="-32" cy="154" r="14" fill="#071022" stroke="#9FB0CC" strokeWidth="2.5" />
            <circle cx="68" cy="154" r="14" fill="#071022" stroke="#9FB0CC" strokeWidth="2.5" />

            {/* Mounted MPU6050 IMU sensor node */}
            <circle cx="22" cy="126" r="18" fill={triggered ? 'rgba(255,121,136,0.22)' : 'rgba(92,225,255,0.16)'} />
            <circle cx="22" cy="126" r="6" fill={triggered ? '#FF7988' : '#5CE1FF'} stroke="#F6EFDC" strokeWidth="1.5" />
            <text x="22" y="76" textAnchor="middle" fill="#F3D98B" fontSize="11" fontWeight="700" fontFamily="var(--font-mono)">
              IMU {curVal.toFixed(2)} g
            </text>
          </motion.g>

          {/* 5-sample averaging badge & Camera Review Handoff box on right */}
          <g transform="translate(876 58)">
            <rect
              width="286"
              height="122"
              rx="4"
              fill="#071226"
              fillOpacity="0.92"
              stroke={sentToCamera ? '#FFC079' : '#34486A'}
              strokeWidth="1.5"
            />
            <line x1="0" y1="0" x2="286" y2="0" stroke={sentToCamera ? '#FFC079' : '#5CE1FF'} strokeWidth="2.5" />
            <text x="16" y="26" fill="#F3D98B" fontSize="12.5" fontWeight="700" fontFamily="var(--font-body)">
              {sentToCamera ? 'Candidate → Camera review' : '5-sample deterministic filter'}
            </text>
            <text x="16" y="48" fill="#9FB0CC" fontSize="10.5" fontFamily="var(--font-mono)">
              mean(s₁..s₅) {event && triggered ? '≥' : '<'} 0.717 g
            </text>
            <rect x="16" y="64" width="254" height="22" rx="2" fill="#0F223F" stroke="#28436D" />
            <rect
              x="16"
              y="64"
              width={254 * clamp01(curVal / 1.0)}
              height="22"
              rx="2"
              fill={triggered ? '#FF7988' : '#5CE1FF'}
              opacity="0.78"
            />
            <line x1={16 + 254 * THRESHOLD} y1="60" x2={16 + 254 * THRESHOLD} y2="90" stroke="#FFC079" strokeWidth="2" />
            <text x="16" y="108" fill={sentToCamera ? '#FFC079' : '#9FB0CC'} fontSize="10" fontFamily="var(--font-body)">
              {sentToCamera ? 'Camera AI & RSU verify before confirming' : 'Trigger alone never confirms an accident'}
            </text>
          </g>
        </svg>

        {/* BOTTOM HALF: Live 100 Hz Waveform + 5-Sample Average + 0.717 g Threshold + 2 s Cooldown */}
        <div className="signal-chart" role="img" aria-label={chartAriaLabel}>
          <svg viewBox="0 0 1200 245" preserveAspectRatio="none">
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1.0].map((g) => (
              <g key={g}>
                <line x1={plotLeft} y1={yFor(g)} x2={plotRight} y2={yFor(g)} stroke="#1D3559" strokeWidth="1" />
                <text x={plotLeft - 10} y={yFor(g) + 4} textAnchor="end" fill="#9FB0CC" fontSize="11" fontFamily="var(--font-mono)">
                  {g.toFixed(2)} g
                </text>
              </g>
            ))}

            {/* X-axis second ticks */}
            {[0, 1, 2, 3, 4, 5, 6].map((sec) => (
              <text key={sec} x={xFor(sec * 100)} y={plotBottom + 18} textAnchor="middle" fill="#9FB0CC" fontSize="11" fontFamily="var(--font-mono)">
                {sec} s
              </text>
            ))}

            {/* 2-second cooldown shaded window */}
            {triggered && (
              <g>
                <rect
                  x={xFor(triggerIdx)}
                  y={plotTop}
                  width={(xFor(Math.min(600, triggerIdx + 200)) - xFor(triggerIdx)) * (reduced ? 1 : Math.max(0.15, cooldownProgress))}
                  height={plotBottom - plotTop}
                  fill="rgba(255, 192, 121, 0.14)"
                  stroke="rgba(255, 192, 121, 0.45)"
                  strokeDasharray="4 4"
                />
                <text
                  x={xFor(triggerIdx) + 12}
                  y={plotTop + 18}
                  fill="#FFC079"
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  2.0 s cooldown
                </text>
              </g>
            )}

            {/* 0.717 g threshold line */}
            {showThreshold && (
              <g>
                <line x1={plotLeft} y1={yFor(THRESHOLD)} x2={plotRight} y2={yFor(THRESHOLD)} stroke="#FFC079" strokeWidth="1.8" strokeDasharray="8 6" />
                <text x={plotRight - 6} y={yFor(THRESHOLD) - 7} textAnchor="end" fill="#FFC079" fontSize="11.5" fontWeight="700" fontFamily="var(--font-mono)">
                  Threshold ≈ 0.717 g
                </text>
              </g>
            )}

            {/* Raw 100 Hz trace */}
            <path d={rawPath} fill="none" stroke="#5CE1FF" strokeWidth={showAvg ? 1.2 : 2.6} opacity={showAvg ? 0.35 : 0.92} />

            {/* 5-sample moving average trace */}
            {showAvg && <path d={avgPath} fill="none" stroke="#5CE1FF" strokeWidth="3" />}

            {/* Trigger crossing marker */}
            {triggered && (
              <g transform={`translate(${xFor(triggerIdx)} ${yFor(avg[triggerIdx])})`}>
                <circle r="12" fill="rgba(255, 121, 136, 0.28)" />
                <circle r="5.5" fill="#FF7988" stroke="#F6EFDC" strokeWidth="1.8" />
              </g>
            )}

            {/* Live sampling head */}
            <circle
              cx={xFor(visibleCount - 1)}
              cy={yFor(curVal)}
              r="4.5"
              fill="#F3D98B"
              stroke="#071022"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        <div className="omar-caption">
          <p>{caption}</p>
          <span className={`omar-status-pill ${triggered ? 'is-alert' : ''}`}>{statusLabel}</span>
        </div>
        <div className="omar-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(clamp01(t / FILM_DURATION) * 100)}%` }} />
        </div>
      </div>

      <div className={`omar-transport ${audience ? '' : 'omar-transport--discreet'}`} aria-label="IMU signal controls">
        <div className="omar-btn-group">
          <button type="button" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => { setTime(0); setPlaying(!reduced); }}>
            Replay
          </button>
        </div>
        <div className="omar-btn-group">
          <button type="button" aria-pressed={event} onClick={() => setEvent(true)}>
            Candidate event
          </button>
          <button type="button" aria-pressed={!event} onClick={() => setEvent(false)}>
            Ordinary movement
          </button>
        </div>
      </div>
    </div>
  );
}
