import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cinemaEase } from '../../components/cinematicMotion';
import './dashboard.css';

const DURATION = 18.0;
const LOOP = 20.2;

const BEATS = [
  { start: 0, end: 5.0, label: 'Target road history', caption: '120 s of historical vehicle speeds are collected along the target road across 30 SUMO runs.' },
  { start: 5.0, end: 11.2, label: 'Neighbor congestion', caption: 'Congestion builds on neighboring feeder roads before reaching the target junction.' },
  { start: 11.2, end: DURATION, label: '60 s forecast horizon', caption: 'Spatial models (target + neighbors) anticipate the incoming speed drop 60 s ahead.' },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

const STEP_STARTS = [0, 5.2, 11.4] as const;

export function ForecastDiagram({ step, audience = false, preview = false }: { step: number; audience?: boolean; preview?: boolean }) {
  const reduced = Boolean(useReducedMotion());
  const [mode, setMode] = useState<'spatial' | 'road-only'>('spatial');
  const [time, setTime] = useState(() => (reduced || preview ? [3.8, 9.6, 15.8][Math.min(2, step)] : STEP_STARTS[Math.min(2, step)] ?? 0));
  const [playing, setPlaying] = useState(() => !reduced && !preview);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    const idx = Math.min(2, Math.max(0, step));
    if (reduced || preview) {
      setTime([3.8, 9.6, 15.8][idx]);
      setPlaying(false);
    } else {
      setTime(STEP_STARTS[idx]);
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
      setTime((prev) => (prev + dt >= LOOP ? 0 : prev + dt));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reduced, preview]);

  const t = Math.min(time, DURATION);
  const beatIdx = Math.max(0, BEATS.findIndex((b) => t >= b.start && t < b.end));
  const beat = BEATS[beatIdx] ?? BEATS[BEATS.length - 1];

  const showNeighbors = t >= 5.0 && mode === 'spatial';
  const showForecast = t >= 11.2;
  const congestionAdvance = clamp01((t - 4.0) / 11.0);

  // Subtle camera zoom into the junction during neighbor & forecast beats
  const cam =
    beatIdx === 0
      ? { scale: 1.08, x: -38, y: -16 }
      : beatIdx === 1
        ? { scale: 1.18, x: -84, y: -36 }
        : { scale: 1.12, x: -64, y: -24 };

  return (
    <div className="omar-film">
      <div className="omar-stage">
        <div className="omar-hud-top">
          <div className="omar-beat-pill">
            <b>0{beatIdx + 1}</b>
            <span>{beat.label}</span>
          </div>
          <span className="omar-tag">30 SUMO runs · 18 / 6 / 6 split · 40 model fits · Illustrative</span>
        </div>

        <svg
          className="omar-canvas"
          viewBox="0 0 1200 500"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Moving road network illustrating 120-second historical observations, neighboring road congestion, and 60-second speed forecast"
        >
          <defs>
            <linearGradient id="fc-congestion" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF7988" stopOpacity="0.88" />
              <stop offset="65%" stopColor="#FFC079" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFC079" stopOpacity="0" />
            </linearGradient>
          </defs>

          <motion.g
            animate={{ scale: cam.scale, x: cam.x, y: cam.y }}
            transition={reduced ? { duration: 0 } : { duration: 0.85, ease: cinemaEase }}
            style={{ originX: 0, originY: 0 }}
          >
            {/* Background road network grid */}
            <g stroke="#182F52" strokeWidth="14" strokeLinecap="round" fill="none">
              <path d="M 110 112 L 770 112" />
              <path d="M 110 356 L 770 356" />
              <path d="M 270 50 L 270 420" />
              <path d="M 550 50 L 550 420" />
            </g>

            {/* Neighboring Feeder Road (top-left curving into target junction at x=360) */}
            <g opacity={showNeighbors ? 1 : 0.34}>
              <path
                d="M 118 112 L 270 112 L 360 232"
                fill="none"
                stroke={showNeighbors ? '#FFC079' : '#29456E'}
                strokeWidth="22"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.28"
              />
              <path
                d="M 118 112 L 270 112 L 360 232"
                fill="none"
                stroke={showNeighbors ? '#FFC079' : '#33527F'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Neighboring southern feeder */}
              <path
                d="M 150 356 L 270 356 L 360 232"
                fill="none"
                stroke={showNeighbors ? '#5CE1FF' : '#29456E'}
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.65"
              />
              <text x="286" y="96" fill={showNeighbors ? '#FFC079' : '#7C93B8'} fontSize="12" fontWeight="700" fontFamily="var(--font-body)">
                Neighboring feeder road (incoming congestion)
              </text>
            </g>

            {/* Target Road (central horizontal corridor) */}
            <g>
              <path d="M 120 232 L 760 232" fill="none" stroke="#1E3B66" strokeWidth="30" strokeLinecap="round" />
              <path d="M 120 232 L 760 232" fill="none" stroke="#5CE1FF" strokeWidth="2.2" strokeDasharray="10 10" opacity="0.65" />
              <text x="470" y="206" fill="#5CE1FF" fontSize="13.5" fontWeight="700" fontFamily="var(--font-body)">
                Target road · speed bin forecast
              </text>
            </g>

            {/* Animated congestion wave advancing from neighboring feeder toward target junction */}
            {showNeighbors && (
              <g>
                <circle
                  cx={160 + congestionAdvance * 205}
                  cy={112 + Math.max(0, congestionAdvance - 0.52) * 245}
                  r="42"
                  fill="url(#fc-congestion)"
                />
              </g>
            )}

            {/* Moving vehicles on Neighboring Feeder (slowing/bunched red/amber) */}
            {[0, 1, 2, 3].map((i) => {
              const p = clamp01((0.12 + i * 0.14 + congestionAdvance * 0.55) % 1);
              const x = p < 0.55 ? 120 + (p / 0.55) * 150 : 270 + ((p - 0.55) / 0.45) * 90;
              const y = p < 0.55 ? 112 : 112 + ((p - 0.55) / 0.45) * 120;
              const angle = p < 0.55 ? 0 : 53;
              return (
                <g key={`nb-${i}`} transform={`translate(${x} ${y}) rotate(${angle})`} opacity={showNeighbors ? 1 : 0.35}>
                  <rect x="-11" y="-5.5" width="22" height="11" rx="3" fill="#FF7988" stroke="#071022" strokeWidth="1.2" />
                </g>
              );
            })}

            {/* Moving vehicles on Target Road (flowing cyan, slowing ahead of forecast) */}
            {[0, 1, 2, 3, 4].map((i) => {
              const x = 140 + ((i * 125 + t * 42) % 600);
              const slowed = showForecast && x > 360 && x < 580;
              return (
                <g key={`tg-${i}`} transform={`translate(${x} 232)`}>
                  <rect
                    x="-12"
                    y="-6"
                    width="24"
                    height="12"
                    rx="3"
                    fill={slowed ? '#FFC079' : '#5CE1FF'}
                    stroke="#071022"
                    strokeWidth="1.3"
                  />
                </g>
              );
            })}

            {/* Predicted congestion zone on Target Road (+60s horizon) */}
            {showForecast && (
              <g>
                <rect
                  x="382"
                  y="214"
                  width="246"
                  height="36"
                  rx="4"
                  fill={mode === 'spatial' ? 'rgba(255,192,121,0.22)' : 'rgba(92,225,255,0.12)'}
                  stroke={mode === 'spatial' ? '#FFC079' : '#5CE1FF'}
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
                <text
                  x="505"
                  y="270"
                  textAnchor="middle"
                  fill={mode === 'spatial' ? '#FFC079' : '#9FB0CC'}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {mode === 'spatial' ? 'Predicted slowdown (+60 s)' : 'Road-only misses feeder wave'}
                </text>
              </g>
            )}
          </motion.g>

          {/* Diegetic Forecast Horizon Panel (right side of canvas) */}
          <g transform="translate(804 74)">
            <rect width="348" height="328" rx="4" fill="#071226" fillOpacity="0.93" stroke="#34486A" strokeWidth="1.3" />
            <line x1="0" y1="0" x2="348" y2="0" stroke="#D4AF5A" strokeWidth="2.5" />
            <text x="18" y="28" fill="#F3D98B" fontSize="13.5" fontWeight="700" fontFamily="var(--font-body)">
              Observation → Forecast window
            </text>

            {/* Timeline bar: -120s history -> 0s now -> +60s target bin */}
            <g transform="translate(18 46)">
              <rect width="206" height="18" rx="2" fill="rgba(92,225,255,0.18)" stroke="#5CE1FF" />
              <text x="103" y="13" textAnchor="middle" fill="#5CE1FF" fontSize="9.5" fontFamily="var(--font-mono)">
                -120 s history
              </text>
              <rect
                x="212"
                width="100"
                height="18"
                rx="2"
                fill={showForecast ? 'rgba(255,192,121,0.22)' : 'rgba(52,72,106,0.25)'}
                stroke={showForecast ? '#FFC079' : '#34486A'}
              />
              <text x="262" y="13" textAnchor="middle" fill={showForecast ? '#FFC079' : '#9FB0CC'} fontSize="9.5" fontFamily="var(--font-mono)">
                +60 s bin
              </text>
            </g>

            {/* Mini live speed curve: historical cyan -> predicted amber/dashed */}
            <g transform="translate(18 82)">
              <rect width="312" height="106" rx="2" fill="#0B1933" stroke="#1E365C" />
              <line x1="206" y1="0" x2="206" y2="106" stroke="#D4AF5A" strokeDasharray="4 4" />
              <text x="202" y="14" textAnchor="end" fill="#D4AF5A" fontSize="9" fontFamily="var(--font-mono)">
                t = 0 s
              </text>
              {/* Historical speed trace */}
              <path
                d="M 10 34 Q 60 30, 108 35 T 206 38"
                fill="none"
                stroke="#5CE1FF"
                strokeWidth="2.6"
              />
              {/* Road-only naive flat continuation */}
              <path
                d="M 206 38 L 302 42"
                fill="none"
                stroke="#5CE1FF"
                strokeWidth="1.6"
                strokeDasharray="4 4"
                opacity={showForecast ? 0.55 : 0.15}
              />
              {/* Spatial prediction anticipating slowdown */}
              {showForecast && mode === 'spatial' && (
                <path
                  d="M 206 38 Q 252 56, 302 82"
                  fill="none"
                  stroke="#FFC079"
                  strokeWidth="3"
                />
              )}
              <text x="12" y="96" fill="#9FB0CC" fontSize="9" fontFamily="var(--font-mono)">
                Speed (m/s) · illustrative
              </text>
            </g>

            {/* Approved Study Parameters */}
            <g transform="translate(18 206)" fontFamily="var(--font-body)" fontSize="11">
              <text y="14" fill="#F6EFDC" fontWeight="600">Scenarios:</text>
              <text x="72" y="14" fill="#9FB0CC">Normal · Rush-hour · Blocked road</text>
              <text y="38" fill="#F6EFDC" fontWeight="600">SUMO split:</text>
              <text x="84" y="38" fill="#5CE1FF" fontFamily="var(--font-mono)">18 train / 6 val / 6 test (30 runs)</text>
              <text y="62" fill="#F6EFDC" fontWeight="600">Model fits:</text>
              <text x="78" y="62" fill="#F3D98B" fontFamily="var(--font-mono)">40 learned-model fits</text>
              <text y="86" fill="#F6EFDC" fontWeight="600">Comparison:</text>
              <text x="88" y="86" fill={mode === 'spatial' ? '#7DE0A8' : '#9FB0CC'}>
                {mode === 'spatial' ? 'Target + Neighboring roads' : 'Target road only'}
              </text>
            </g>
          </g>
        </svg>

        <div className="omar-caption">
          <p>{beat.caption}</p>
          <span className={`omar-status-pill ${showForecast ? 'is-warn' : ''}`}>
            {mode === 'spatial' ? 'Spatial: Target + Neighbors' : 'Road-only baseline'}
          </span>
        </div>
        <div className="omar-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(clamp01(t / DURATION) * 100)}%` }} />
        </div>
      </div>

      <div className={`omar-transport ${audience ? '' : 'omar-transport--discreet'}`} aria-label="Forecasting controls">
        <div className="omar-btn-group">
          <button type="button" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => { setTime(0); setPlaying(!reduced); }}>
            Replay
          </button>
        </div>
        <div className="omar-btn-group">
          <button type="button" aria-pressed={mode === 'spatial'} onClick={() => setMode('spatial')}>
            Target + Neighbors
          </button>
          <button type="button" aria-pressed={mode === 'road-only'} onClick={() => setMode('road-only')}>
            Road-only
          </button>
        </div>
      </div>
    </div>
  );
}
