import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import './protocols.css';

const DURATION = 18.0;
const LOOP = 20.2;

const BEATS = [
  { start: 0, end: 3.8, label: 'Enrollment & key check', caption: 'Trusted authority verifies vehicle eligibility and key ownership, issuing a pseudonym credential.' },
  { start: 3.8, end: 7.4, label: 'Signed message', caption: 'VEH-04 signs each observation with its private key, attaching its pseudonym credential and timestamp.' },
  { start: 7.4, end: 11.4, label: 'Receiver verification', caption: 'Receivers verify credential, signature, and freshness before trusting any vehicle message.' },
  { start: 11.4, end: 14.8, label: 'Replay & expiry rejection', caption: 'Old, expired, or repeated (replay) messages are immediately rejected by the receiver.' },
  { start: 14.8, end: DURATION, label: 'TLS to backend', caption: 'TLS protects the RSU-to-backend link. A valid signature never independently proves a crash.' },
];

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

export function ProtocolExhibit({ audience = false, preview = false }: { audience?: boolean; preview?: boolean }) {
  const reduced = Boolean(useReducedMotion());
  const [time, setTime] = useState(() => (reduced || preview ? 16.2 : 0));
  const [playing, setPlaying] = useState(() => !reduced && !preview);
  const lastRef = useRef<number | null>(null);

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

  const enrolled = t >= 1.6;
  const signed = t >= 4.0;
  const verifying = t >= 7.4;
  const replayTest = t >= 11.4 && t < 14.8;
  const tlsActive = t >= 14.8;

  const credT = clamp01((t - 1.2) / 2.2);
  const msgT = clamp01(((t - 5.2) % 3.0) / 3.0);
  const tlsT = clamp01(((t - 14.8) % 2.4) / 2.4);

  return (
    <div className="mark-film">
      <div className="mark-stage">
        <div className="mark-hud-top">
          <div className="mark-beat-pill">
            <b>0{beatIdx + 1}</b>
            <span>{beat.label}</span>
          </div>
          <span className="mark-tag">Object continuity: VEH-04 · Pseudonym credential · TLS</span>
        </div>

        <svg
          className="mark-canvas"
          viewBox="0 0 1200 500"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Choreographed message trust protocol from trusted authority enrollment to vehicle signing, freshness checks, replay rejection, and TLS backend link"
        >
          {/* Subtle grid */}
          <g stroke="#1A3256" strokeWidth="0.6" opacity="0.32">
            {Array.from({ length: 24 }, (_, i) => (
              <line key={`v-${i}`} x1={i * 50} y1="0" x2={i * 50} y2="500" />
            ))}
          </g>

          {/* TOP: TRUSTED AUTHORITY (Enrollment & Credential Issuance) */}
          <g transform="translate(88 68)">
            <rect width="268" height="92" rx="4" fill="#0B1C38" stroke="#D4AF5A" strokeWidth="1.8" />
            <rect width="268" height="4" fill="#D4AF5A" />
            <text x="16" y="28" fill="#F3D98B" fontSize="13.5" fontWeight="700" fontFamily="var(--font-body)">
              Trusted Authority (TA)
            </text>
            <text x="16" y="50" fill="#9FB0CC" fontSize="10.5" fontFamily="var(--font-body)">
              1. Verifies vehicle eligibility & key ownership
            </text>
            <text x="16" y="70" fill="#5CE1FF" fontSize="10" fontFamily="var(--font-mono)">
              2. Issues credential (pseudonym ↔ pubKey)
            </text>
          </g>

          {/* Credential issuance path from TA -> VEH-04 */}
          <path d="M 222 160 L 222 254" fill="none" stroke="#D4AF5A" strokeWidth="2" strokeDasharray="5 4" opacity={enrolled ? 0.9 : 0.3} />
          {enrolled && t < 4.5 && !reduced && (
            <g transform={`translate(222 ${165 + credT * 84})`}>
              <rect x="-46" y="-11" width="92" height="22" rx="3" fill="#17243F" stroke="#D4AF5A" strokeWidth="1.4" />
              <text x="0" y="4" textAnchor="middle" fill="#F3D98B" fontSize="9.5" fontFamily="var(--font-mono)">
                CREDENTIAL
              </text>
            </g>
          )}

          {/* LEFT: PERSISTENT HERO VEHICLE (VEH-04) */}
          <g transform="translate(88 254)">
            <rect width="268" height="142" rx="4" fill="#0B1E3B" stroke={signed ? '#5CE1FF' : '#34486A'} strokeWidth="1.8" />
            <text x="16" y="28" fill="#5CE1FF" fontSize="13.5" fontWeight="700" fontFamily="var(--font-mono)">
              VEH-04 (enrolled)
            </text>
            {/* Vehicle icon */}
            <rect x="196" y="12" width="54" height="24" rx="5" fill="#5CE1FF" stroke="#071022" strokeWidth="1.5" />
            <rect x="228" y="16" width="10" height="16" rx="2" fill="#0B1730" opacity="0.72" />

            {/* Persistent Credential + Private-Key Signing */}
            <g transform="translate(16 46)" opacity={enrolled ? 1 : 0.3}>
              <rect width="236" height="34" rx="2" fill="#17243F" stroke="#D4AF5A" />
              <text x="10" y="21" fill="#F3D98B" fontSize="10.5" fontFamily="var(--font-mono)">
                Credential: PID-04 ↔ pubKey
              </text>
            </g>
            <g transform="translate(16 90)" opacity={signed ? 1 : 0.25}>
              <rect width="236" height="36" rx="2" fill="#0F2744" stroke="#7DE0A8" />
              <text x="10" y="15" fill="#F6EFDC" fontSize="10.5" fontWeight="600" fontFamily="var(--font-body)">
                Signs with private key
              </text>
              <text x="10" y="29" fill="#7DE0A8" fontSize="9.2" fontFamily="var(--font-mono)">
                Data + Credential + Sig + Timestamp
              </text>
            </g>
          </g>

          {/* Wireless V2I Path: VEH-04 -> RSU */}
          <path
            d="M 356 325 L 516 325"
            fill="none"
            stroke={replayTest ? '#FF7988' : '#5CE1FF'}
            strokeWidth="2.4"
            strokeDasharray="6 5"
            opacity={signed ? 0.92 : 0.25}
          />
          {signed && !reduced && (
            <g transform={`translate(${368 + msgT * 136} 325)`}>
              <rect
                x="-36"
                y="-13"
                width="72"
                height="26"
                rx="3"
                fill={replayTest ? '#381523' : '#0B2444'}
                stroke={replayTest ? '#FF7988' : '#5CE1FF'}
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fill={replayTest ? '#FF7988' : '#F6EFDC'}
                fontSize="9.2"
                fontFamily="var(--font-mono)"
              >
                {replayTest ? 'REPLAY!' : 'V1 PKT'}
              </text>
            </g>
          )}

          {/* CENTER: RSU / RECEIVER VERIFICATION GATE */}
          <g transform="translate(516 146)" opacity={verifying ? 1 : 0.35}>
            <rect
              width="318"
              height="252"
              rx="4"
              fill="#071226"
              fillOpacity="0.94"
              stroke={replayTest ? '#FF7988' : verifying ? '#7DE0A8' : '#34486A'}
              strokeWidth="1.8"
            />
            <line x1="0" y1="0" x2="318" y2="0" stroke={replayTest ? '#FF7988' : '#5CE1FF'} strokeWidth="2.5" />
            <text x="18" y="28" fill="#F3D98B" fontSize="13.5" fontWeight="700" fontFamily="var(--font-body)">
              Receiver / RSU checks
            </text>

            {[
              { title: '1. Credential valid', desc: 'Issued by Trusted Authority', status: 'PASS', bad: false },
              { title: '2. Signature valid', desc: 'Matches vehicle public key', status: 'PASS', bad: false },
              {
                title: '3. Freshness check',
                desc: 'Rejects old, expired & repeated packets',
                status: replayTest ? 'REJECT' : 'PASS',
                bad: replayTest,
              },
            ].map((chk, idx) => (
              <g key={chk.title} transform={`translate(18 ${44 + idx * 54})`}>
                <rect
                  width="282"
                  height="44"
                  rx="2"
                  fill="#0E203C"
                  stroke={chk.bad ? '#FF7988' : '#7DE0A8'}
                  strokeWidth="1.1"
                />
                <text x="12" y="18" fill="#F6EFDC" fontSize="11" fontWeight="700" fontFamily="var(--font-body)">
                  {chk.title}
                </text>
                <text x="12" y="34" fill="#9FB0CC" fontSize="9.5" fontFamily="var(--font-body)">
                  {chk.desc}
                </text>
                <text
                  x="270"
                  y="24"
                  textAnchor="end"
                  fill={chk.bad ? '#FF7988' : '#7DE0A8'}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="var(--font-mono)"
                >
                  {chk.status}
                </text>
              </g>
            ))}

            {/* Explicit scientific caveat inside gate */}
            <rect x="18" y="210" width="282" height="28" rx="2" fill="rgba(255,192,121,0.12)" stroke="#FFC079" />
            <text x="159" y="228" textAnchor="middle" fill="#FFC079" fontSize="10" fontWeight="600" fontFamily="var(--font-body)">
              Valid signature ≠ proof of an accident
            </text>
          </g>

          {/* TLS Tunnel: RSU -> Backend */}
          <g opacity={tlsActive ? 1 : 0.25}>
            <line x1="834" y1="272" x2="928" y2="272" stroke="#7DE0A8" strokeWidth="3.5" />
            {tlsActive && !reduced && <circle cx={842 + tlsT * 78} cy="272" r="5" fill="#7DE0A8" />}
            <text x="881" y="258" textAnchor="middle" fill="#7DE0A8" fontSize="10.5" fontWeight="700" fontFamily="var(--font-mono)">
              TLS
            </text>

            {/* RIGHT: BACKEND SERVER */}
            <g transform="translate(928 192)">
              <rect width="218" height="160" rx="4" fill="#0B1E3B" stroke="#7DE0A8" strokeWidth="1.8" />
              <rect width="218" height="4" fill="#7DE0A8" />
              <text x="16" y="30" fill="#7DE0A8" fontSize="13.5" fontWeight="700" fontFamily="var(--font-body)">
                Backend & Twin
              </text>
              <text x="16" y="54" fill="#F6EFDC" fontSize="10.5" fontFamily="var(--font-body)">
                • Encrypted TLS link
              </text>
              <text x="16" y="76" fill="#F6EFDC" fontSize="10.5" fontFamily="var(--font-body)">
                • Re-verifies reports
              </text>
              <text x="16" y="98" fill="#F6EFDC" fontSize="10.5" fontFamily="var(--font-body)">
                • Updates twin state
              </text>
              <text x="16" y="120" fill="#F6EFDC" fontSize="10.5" fontFamily="var(--font-body)">
                • Logs incident evidence
              </text>
            </g>
          </g>
        </svg>

        <div className="mark-caption">
          <p>{beat.caption}</p>
          <span className={`mark-pill ${replayTest ? 'is-reject' : tlsActive ? 'is-ok' : ''}`}>
            {replayTest ? 'Old / replay rejected' : tlsActive ? 'TLS protected' : beat.label}
          </span>
        </div>
        <div className="mark-progress" aria-hidden="true">
          <span style={{ width: `${Math.round(clamp01(t / DURATION) * 100)}%` }} />
        </div>
      </div>

      <div className={`mark-transport ${audience ? '' : 'mark-transport--discreet'}`} aria-label="Protocol animation controls">
        <div className="mark-btn-group">
          <button type="button" onClick={() => setPlaying((p) => !p)} disabled={reduced}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={() => { setTime(0); setPlaying(!reduced); }}>
            Replay
          </button>
        </div>
        <span className="mark-tag">Enrollment → Sign → Verify → Reject replay → TLS</span>
      </div>
    </div>
  );
}
