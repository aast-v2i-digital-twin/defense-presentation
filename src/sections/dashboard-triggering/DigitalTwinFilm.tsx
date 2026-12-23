import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import './dashboard.css';

const DURATION = 16.0;
const LOOP = 18.2;

const BEATS = [
  { start: 0, end: 3.6, label: 'Physical road', caption: 'Physical and simulated vehicles generate live position, speed, and motion observations.' },
  { start: 3.6, end: 7.4, label: 'V2I & RSU', caption: 'Signed observations travel over V2I to the roadside unit and through TLS to the backend.' },
  { start: 7.4, end: 11.4, label: 'Backend & twin', caption: 'Backend verification reconstructs each vehicle in the virtual road state in 1:1 correspondence.' },
  { start: 11.4, end: DURATION, label: 'Modules & concept', caption: 'Forecasting and IMU triggering are research modules; the unified dashboard remains a proposed interface.' },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

const STEP_STARTS = [0, 3.6, 7.4, 11.4, 12.8] as const;

export function DigitalTwinFilm({ step, audience = false, preview = false }: { step: number; audience?: boolean; preview?: boolean }) {
  const reduced = Boolean(useReducedMotion());
  const [time, setTime] = useState(() => (reduced || preview ? 13.8 : STEP_STARTS[Math.min(4, step)] ?? 0));
  const [playing, setPlaying] = useState(() => !reduced && !preview);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    const target = STEP_STARTS[Math.min(4, step)] ?? 0;
    if (reduced || preview) {
      setTime(step === 0 ? 13.8 : Math.min(DURATION, target + 2.2));
      setPlaying(false);
    } else {
      setTime(target);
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

  // Synchronized physical & virtual vehicle positions along the road (x in 110..560)
  const v1x = 120 + ((t * 28) % 360);
  const v2x = 260 + ((t * 24) % 300);
  const v3x = 410 + ((t * 21) % 180);

  const linkActive = t >= 3.4;
  const backendActive = t >= 7.2;
  const twinActive = t >= 8.2;
  const modulesActive = t >= 11.2;

  const pkt1 = clamp01(((t - 3.6) % 2.4) / 2.4);
  const pkt2 = clamp01(((t - 5.2) % 2.2) / 2.2);

  return (
    <div className="omar-film">
      <div className="omar-stage">
        <div className="omar-hud-top">
          <div className="omar-beat-pill">
            <b>0{beatIdx + 1}</b>
            <span>{beat.label}</span>
          </div>
          <span className="omar-tag">Physical ↔ Virtual Twin · Proposed Dashboard Concept</span>
        </div>

        <svg
          className="omar-canvas"
          viewBox="0 0 1200 500"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Continuous physical-to-digital twin journey from vehicles through RSU and backend verification to research modules and proposed dashboard"
        >
          <defs>
            <linearGradient id="dt-road" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#132645" />
              <stop offset="100%" stopColor="#1A325A" />
            </linearGradient>
            <linearGradient id="dt-twin-road" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#091C36" />
              <stop offset="100%" stopColor="#0F2A4D" />
            </linearGradient>
          </defs>

          {/* Subtle blueprint grid */}
          <g stroke="#1A3256" strokeWidth="0.6" opacity="0.35">
            {Array.from({ length: 24 }, (_, i) => (
              <line key={`v-${i}`} x1={i * 50} y1="0" x2={i * 50} y2="500" />
            ))}
            {Array.from({ length: 10 }, (_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 50} x2="1200" y2={i * 50} />
            ))}
          </g>

          {/* LAYER 1: PHYSICAL ROAD (top-left) */}
          <g transform="translate(54 102)">
            <text x="0" y="-12" fill="#F3D98B" fontSize="13" fontWeight="700" fontFamily="var(--font-body)">
              1. Physical & simulated road
            </text>
            <rect width="540" height="86" rx="4" fill="url(#dt-road)" stroke="#2F4C7A" strokeWidth="1.4" />
            <line x1="16" y1="43" x2="524" y2="43" stroke="#5D7AA6" strokeWidth="1.6" strokeDasharray="12 10" />

            {/* Moving Physical Vehicles */}
            {[
              { id: 'VEH-01', x: v1x, y: 24, color: '#5CE1FF' },
              { id: 'VEH-04', x: v2x, y: 62, color: '#F3D98B' },
              { id: 'VEH-07', x: v3x, y: 24, color: '#5CE1FF' },
            ].map((car) => (
              <g key={car.id} transform={`translate(${car.x - 90} ${car.y})`}>
                <rect x="-18" y="-9" width="36" height="18" rx="4" fill={car.color} stroke="#071022" strokeWidth="1.5" />
                <rect x="4" y="-6" width="6" height="12" rx="1.5" fill="#0B1730" opacity="0.72" />
                <text x="0" y="-13" textAnchor="middle" fill="#9FB0CC" fontSize="9" fontFamily="var(--font-mono)">
                  {car.id}
                </text>
              </g>
            ))}
          </g>

          {/* LAYER 2: V2I COMMUNICATION -> RSU -> TLS BACKEND */}
          <g opacity={linkActive ? 1 : 0.25}>
            {/* Wireless V2I uplink from Physical Road to RSU */}
            <path
              d="M 324 164 L 324 214 L 680 214"
              fill="none"
              stroke="#5CE1FF"
              strokeWidth="2"
              strokeDasharray="6 5"
            />
            {linkActive && !reduced && (
              <circle
                cx={324 + (680 - 324) * pkt1}
                cy={214}
                r="5.5"
                fill="#5CE1FF"
                stroke="#F6EFDC"
                strokeWidth="1.5"
              />
            )}
            <text x="488" y="204" textAnchor="middle" fill="#5CE1FF" fontSize="10.5" fontFamily="var(--font-mono)">
              Signed V2I observations
            </text>

            {/* RSU Node */}
            <g transform="translate(680 186)">
              <rect width="128" height="58" rx="3" fill="#0B1B36" stroke="#D4AF5A" strokeWidth="1.6" />
              <text x="64" y="24" textAnchor="middle" fill="#F3D98B" fontSize="12" fontWeight="700" fontFamily="var(--font-body)">
                Roadside Unit
              </text>
              <text x="64" y="42" textAnchor="middle" fill="#9FB0CC" fontSize="9.5" fontFamily="var(--font-mono)">
                V2I · verify & relay
              </text>
            </g>

            {/* TLS link RSU -> Backend */}
            <line x1="808" y1="215" x2="884" y2="215" stroke="#7DE0A8" strokeWidth="2.2" />
            {backendActive && !reduced && (
              <circle cx={808 + 76 * pkt2} cy={215} r="5" fill="#7DE0A8" />
            )}
            <text x="846" y="205" textAnchor="middle" fill="#7DE0A8" fontSize="9.5" fontFamily="var(--font-mono)">
              TLS
            </text>

            {/* Backend Verification */}
            <g transform="translate(884 180)" opacity={backendActive ? 1 : 0.35}>
              <rect width="248" height="70" rx="3" fill="#0B1E3B" stroke="#7DE0A8" strokeWidth="1.6" />
              <text x="16" y="26" fill="#F6EFDC" fontSize="12.5" fontWeight="700" fontFamily="var(--font-body)">
                Backend verification
              </text>
              <text x="16" y="45" fill="#9FB0CC" fontSize="10" fontFamily="var(--font-body)">
                Checks credentials, signatures & state
              </text>
              <text x="234" y="26" textAnchor="end" fill="#7DE0A8" fontSize="9.5" fontFamily="var(--font-mono)">
                VERIFIED
              </text>
            </g>
          </g>

          {/* LAYER 3: RECONSTRUCTED VIRTUAL DIGITAL TWIN ROAD (synchronized 1:1 with Layer 1!) */}
          <g transform="translate(54 294)" opacity={twinActive ? 1 : 0.22}>
            <text x="0" y="-12" fill="#5CE1FF" fontSize="13" fontWeight="700" fontFamily="var(--font-body)">
              2. Reconstructed virtual road state (1:1 correspondence)
            </text>
            <rect width="540" height="86" rx="4" fill="url(#dt-twin-road)" stroke="#5CE1FF" strokeWidth="1.5" strokeDasharray="6 4" />
            <line x1="16" y1="43" x2="524" y2="43" stroke="#5CE1FF" strokeWidth="1.2" strokeDasharray="8 10" opacity="0.45" />

            {/* Vertical correspondence tethers from Physical to Virtual vehicles */}
            {[
              { id: 'TWIN-01', x: v1x, y: 24, py: -192, color: '#5CE1FF' },
              { id: 'TWIN-04', x: v2x, y: 62, py: -154, color: '#F3D98B' },
              { id: 'TWIN-07', x: v3x, y: 24, py: -192, color: '#5CE1FF' },
            ].map((car) => (
              <g key={car.id}>
                <line
                  x1={car.x - 90}
                  y1={car.py}
                  x2={car.x - 90}
                  y2={car.y - 10}
                  stroke={car.color}
                  strokeWidth="0.9"
                  strokeDasharray="3 4"
                  opacity="0.42"
                />
                <g transform={`translate(${car.x - 90} ${car.y})`}>
                  <rect
                    x="-18"
                    y="-9"
                    width="36"
                    height="18"
                    rx="4"
                    fill="none"
                    stroke={car.color}
                    strokeWidth="1.8"
                  />
                  <circle r="3.2" fill={car.color} />
                  <text x="0" y="21" textAnchor="middle" fill={car.color} fontSize="8.5" fontFamily="var(--font-mono)">
                    {car.id}
                  </text>
                </g>
              </g>
            ))}
          </g>

          {/* Connector from Backend -> Research Modules & Proposed Dashboard */}
          <path
            d="M 1008 250 L 1008 286 M 770 286 L 1008 286 M 770 286 L 770 302 M 1008 286 L 1008 302"
            fill="none"
            stroke="#5CE1FF"
            strokeWidth="1.4"
            opacity={modulesActive ? 0.8 : 0.2}
          />

          {/* LAYER 4: RESEARCH MODULES vs PROPOSED DASHBOARD */}
          <g opacity={modulesActive ? 1 : 0.2}>
            {/* Implemented Research Modules */}
            <g transform="translate(646 302)">
              <rect width="236" height="104" rx="3" fill="#0B1E3B" stroke="#5CE1FF" strokeWidth="1.6" />
              <rect width="236" height="4" fill="#5CE1FF" />
              <text x="14" y="24" fill="#5CE1FF" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
                RESEARCH MODULES
              </text>
              <text x="14" y="48" fill="#F6EFDC" fontSize="12" fontWeight="600" fontFamily="var(--font-body)">
                • Spatial traffic forecasting
              </text>
              <text x="14" y="69" fill="#F6EFDC" fontSize="12" fontWeight="600" fontFamily="var(--font-body)">
                • IMU candidate trigger
              </text>
              <text x="14" y="90" fill="#9FB0CC" fontSize="9.5" fontFamily="var(--font-body)">
                Evaluated in simulation & clips
              </text>
            </g>

            {/* Proposed Monitoring Dashboard (Explicitly Concept) */}
            <g transform="translate(900 302)">
              <rect
                width="244"
                height="104"
                rx="3"
                fill="#141E36"
                stroke="#FFC079"
                strokeWidth="1.6"
                strokeDasharray="6 4"
              />
              <text x="14" y="24" fill="#FFC079" fontSize="10" fontWeight="700" fontFamily="var(--font-mono)">
                PROPOSED INTERFACE · CONCEPT
              </text>
              <text x="14" y="47" fill="#F6EFDC" fontSize="12" fontWeight="600" fontFamily="var(--font-body)">
                Unified twin dashboard
              </text>
              {/* Miniature conceptual wireframe inside */}
              <rect x="14" y="58" width="128" height="34" rx="2" fill="#0B1730" stroke="#34486A" />
              <path d="M 22 82 L 46 72 L 76 76 L 106 64 L 134 68" fill="none" stroke="#FFC079" strokeWidth="1.5" />
              <rect x="150" y="58" width="80" height="14" rx="2" fill="#0B1730" stroke="#34486A" />
              <rect x="150" y="78" width="80" height="14" rx="2" fill="#0B1730" stroke="#34486A" />
            </g>
          </g>
        </svg>

        <div className="omar-caption">
          <p>{beat.caption}</p>
          <span className={`omar-status-pill ${modulesActive ? 'is-warn' : 'is-ok'}`}>
            {modulesActive ? 'Dashboard: proposed concept' : beat.label}
          </span>
        </div>
        <div className="omar-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(clamp01(t / DURATION) * 100)}%` }} />
        </div>
      </div>

      <div className={`omar-transport ${audience ? '' : 'omar-transport--discreet'}`} aria-label="Digital twin animation controls">
        <div className="omar-btn-group">
          <button type="button" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => { setTime(0); setPlaying(!reduced); }}>
            Replay
          </button>
        </div>
        <span className="omar-tag">Research modules vs. proposed dashboard clearly separated</span>
      </div>
    </div>
  );
}
