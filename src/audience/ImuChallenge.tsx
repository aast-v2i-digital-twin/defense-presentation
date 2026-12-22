import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const G_MS2 = 9.80665;
const DEFAULT_THRESHOLD_G = 0.717;
const COOLDOWN_MS = 2000;
const HISTORY_LEN = 120;

interface SamplePoint {
  accelG: number;
  avgG: number;
  gyroDps: number;
  triggered: boolean;
}

type PresetId = 'cruise' | 'brake' | 'candidate' | 'rotation';

interface PresetConfig {
  id: PresetId;
  label: string;
  summary: string;
  sample: (t: number) => { ax: number; ay: number; az: number; gx: number; gy: number; gz: number };
}

const PRESETS: PresetConfig[] = [
  {
    id: 'cruise',
    label: 'Normal road cruise',
    summary: 'Gentle road vibration (~0.18–0.30 g). Five-sample mean stays well below 0.717 g.',
    sample: (t) => ({
      ax: 0.14 * Math.sin(t * 2.7) + 0.05 * Math.cos(t * 7.3),
      ay: 0.12 * Math.cos(t * 2.1),
      az: 0.08 * Math.sin(t * 5.2),
      gx: 4 * Math.sin(t * 1.4),
      gy: 3 * Math.cos(t * 1.1),
      gz: 6 * Math.sin(t * 0.9),
    }),
  },
  {
    id: 'brake',
    label: 'Firm braking / bump',
    summary: 'Moderate deceleration (~0.56 g peak). Approaches the threshold without falsely triggering.',
    sample: (t) => {
      const cycle = t % 5.0;
      const pulse = 0.48 * Math.exp(-(((cycle - 2.2) / 0.35) ** 2));
      return {
        ax: pulse + 0.12 * Math.sin(t * 4.1),
        ay: 0.10 * Math.cos(t * 3.0),
        az: 0.14 * Math.exp(-(((cycle - 2.2) / 0.25) ** 2)),
        gx: 18 * Math.exp(-(((cycle - 2.2) / 0.35) ** 2)),
        gy: 8 * Math.sin(t * 2.0),
        gz: 5 * Math.cos(t * 1.5),
      };
    },
  },
  {
    id: 'candidate',
    label: 'Candidate impact spike',
    summary: 'Sharp linear acceleration impulse (~0.94 g) crosses 0.717 g and starts the 2.0 s cooldown.',
    sample: (t) => {
      const cycle = t % 5.5;
      const spike = 0.88 * Math.exp(-(((cycle - 2.0) / 0.16) ** 2));
      return {
        ax: spike + 0.14 * Math.sin(t * 5.5),
        ay: 0.28 * Math.exp(-(((cycle - 2.0) / 0.18) ** 2)) + 0.08 * Math.cos(t * 3.3),
        az: 0.16 * Math.sin(t * 6.0),
        gx: 35 * Math.exp(-(((cycle - 2.0) / 0.22) ** 2)),
        gy: 24 * Math.exp(-(((cycle - 2.0) / 0.24) ** 2)),
        gz: 12 * Math.sin(t * 2.2),
      };
    },
  },
  {
    id: 'rotation',
    label: 'Gentle rotation only',
    summary: 'High gyroscope angular rate (~125 °/s) with low linear acceleration (~0.11 g). Detector stays quiet because gyroscope rotation alone is not the V2 input.',
    sample: (t) => ({
      ax: 0.06 * Math.sin(t * 2.3),
      ay: 0.07 * Math.cos(t * 1.9),
      az: 0.05 * Math.sin(t * 3.1),
      gx: 95 * Math.sin(t * 2.8),
      gy: 72 * Math.cos(t * 2.1),
      gz: 64 * Math.sin(t * 1.7),
    }),
  },
];

type DeviceMotionEventWithPermission = typeof DeviceMotionEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

type SensorStatus =
  | 'idle'
  | 'requesting'
  | 'live'
  | 'denied'
  | 'unavailable'
  | 'insecure';

function makeEmptyHistory(): SamplePoint[] {
  return Array.from({ length: HISTORY_LEN }, () => ({ accelG: 0, avgG: 0, gyroDps: 0, triggered: false }));
}

export function ImuChallenge() {
  const [sourceMode, setSourceMode] = useState<'prerecorded' | 'live'>('prerecorded');
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>('idle');
  const [sensorMessage, setSensorMessage] = useState(
    'Prerecorded 100 Hz fallback is active. Tap "Enable live motion sensors" on a mobile device over HTTPS to try gentle live movement.',
  );
  const [accelChannel, setAccelChannel] = useState<'linear' | 'gravity-compensated' | 'prerecorded'>('prerecorded');
  const [measuredHz, setMeasuredHz] = useState<number>(100);
  const [presetId, setPresetId] = useState<PresetId>('candidate');
  const [playingFallback, setPlayingFallback] = useState(true);
  const [thresholdG, setThresholdG] = useState<number>(DEFAULT_THRESHOLD_G);

  const [history, setHistory] = useState<SamplePoint[]>(makeEmptyHistory);
  const [latestAccel, setLatestAccel] = useState({ x: 0, y: 0, z: 0, mag: 0, avg: 0 });
  const [latestGyro, setLatestGyro] = useState({ alpha: 0, beta: 0, gamma: 0, mag: 0 });
  const [cooldownRemainingMs, setCooldownRemainingMs] = useState(0);
  const [triggerCount, setTriggerCount] = useState(0);

  const windowRef = useRef<number[]>([]);
  const lastTriggerAtRef = useRef<number>(-Infinity);
  const gravityRef = useRef({ x: 0, y: 0, z: G_MS2, initialized: false });
  const lastSampleTsRef = useRef<number | null>(null);
  const receivedLiveRef = useRef(false);
  const thresholdRef = useRef(thresholdG);
  thresholdRef.current = thresholdG;

  const resetDetector = useCallback(() => {
    windowRef.current = [];
    lastTriggerAtRef.current = -Infinity;
    gravityRef.current = { x: 0, y: 0, z: G_MS2, initialized: false };
    setHistory(makeEmptyHistory());
    setCooldownRemainingMs(0);
    setTriggerCount(0);
  }, []);

  const ingestSample = useCallback((
    axG: number,
    ayG: number,
    azG: number,
    gx: number,
    gy: number,
    gz: number,
    nowMs: number,
  ) => {
    const accelG = Math.hypot(axG, ayG, azG);
    const gyroDps = Math.hypot(gx, gy, gz);

    const win = windowRef.current;
    win.push(accelG);
    if (win.length > 5) win.shift();
    const avgG = win.reduce((sum, v) => sum + v, 0) / win.length;

    const inCooldown = nowMs - lastTriggerAtRef.current < COOLDOWN_MS;
    let triggered = false;
    if (!inCooldown && win.length >= 5 && avgG >= thresholdRef.current) {
      lastTriggerAtRef.current = nowMs;
      triggered = true;
      setTriggerCount((count) => count + 1);
    }

    const remaining = Math.max(0, COOLDOWN_MS - (nowMs - lastTriggerAtRef.current));
    setCooldownRemainingMs(remaining);
    setLatestAccel({ x: axG, y: ayG, z: azG, mag: accelG, avg: avgG });
    setLatestGyro({ alpha: gx, beta: gy, gamma: gz, mag: gyroDps });
    setHistory((prev) => [...prev.slice(1), { accelG, avgG, gyroDps, triggered }]);
  }, []);

  // Prerecorded 100 Hz fallback loop (rendered at ~25 Hz visual ticks, advancing 4 samples/tick at 100 Hz)
  useEffect(() => {
    if (sourceMode !== 'prerecorded' || !playingFallback) return;
    const preset = PRESETS.find((item) => item.id === presetId) ?? PRESETS[0];
    let simTimeSec = 0;
    let simClockMs = 0;
    const timer = window.setInterval(() => {
      simTimeSec += 0.04;
      simClockMs += 40;
      const sample = preset.sample(simTimeSec);
      ingestSample(sample.ax, sample.ay, sample.az, sample.gx, sample.gy, sample.gz, simClockMs);
    }, 40);
    return () => window.clearInterval(timer);
  }, [sourceMode, playingFallback, presetId, ingestSample]);

  // Live DeviceMotion listener when enabled
  useEffect(() => {
    if (sourceMode !== 'live' || sensorStatus !== 'live') return;
    receivedLiveRef.current = false;
    lastSampleTsRef.current = null;

    const onMotion = (event: DeviceMotionEvent) => {
      const nowMs = performance.now();
      receivedLiveRef.current = true;

      if (typeof event.interval === 'number' && event.interval > 0) {
        const hz = event.interval > 1 ? 1000 / event.interval : 1 / event.interval;
        if (Number.isFinite(hz) && hz > 1 && hz <= 500) {
          setMeasuredHz((prev) => Math.round(prev * 0.8 + hz * 0.2));
        }
      } else if (lastSampleTsRef.current !== null) {
        const dt = nowMs - lastSampleTsRef.current;
        if (dt > 2 && dt < 500) {
          setMeasuredHz((prev) => Math.round(prev * 0.8 + (1000 / dt) * 0.2));
        }
      }
      lastSampleTsRef.current = nowMs;

      const lin = event.acceleration;
      const inc = event.accelerationIncludingGravity;
      let axG = 0;
      let ayG = 0;
      let azG = 0;

      if (lin && (lin.x !== null || lin.y !== null || lin.z !== null)) {
        setAccelChannel('linear');
        axG = (lin.x ?? 0) / G_MS2;
        ayG = (lin.y ?? 0) / G_MS2;
        azG = (lin.z ?? 0) / G_MS2;
      } else if (inc && (inc.x !== null || inc.y !== null || inc.z !== null)) {
        setAccelChannel('gravity-compensated');
        const ix = inc.x ?? 0;
        const iy = inc.y ?? 0;
        const iz = inc.z ?? 0;
        const g = gravityRef.current;
        if (!g.initialized) {
          g.x = ix; g.y = iy; g.z = iz; g.initialized = true;
        } else {
          const alpha = 0.85;
          g.x = alpha * g.x + (1 - alpha) * ix;
          g.y = alpha * g.y + (1 - alpha) * iy;
          g.z = alpha * g.z + (1 - alpha) * iz;
        }
        axG = (ix - g.x) / G_MS2;
        ayG = (iy - g.y) / G_MS2;
        azG = (iz - g.z) / G_MS2;
      } else {
        return;
      }

      const rot = event.rotationRate;
      const gx = rot?.alpha ?? 0;
      const gy = rot?.beta ?? 0;
      const gz = rot?.gamma ?? 0;

      ingestSample(axG, ayG, azG, gx, gy, gz, nowMs);
    };

    window.addEventListener('devicemotion', onMotion);
    const noDataTimeout = window.setTimeout(() => {
      if (!receivedLiveRef.current) {
        setSensorStatus('unavailable');
        setSourceMode('prerecorded');
        setAccelChannel('prerecorded');
        setMeasuredHz(100);
        setSensorMessage(
          'No live DeviceMotion samples arrived from this browser or device. Switched to the prerecorded 100 Hz fallback.',
        );
      }
    }, 1800);

    return () => {
      window.removeEventListener('devicemotion', onMotion);
      window.clearTimeout(noDataTimeout);
    };
  }, [sourceMode, sensorStatus, ingestSample]);

  async function enableLiveSensors() {
    if (typeof window === 'undefined' || typeof DeviceMotionEvent === 'undefined') {
      setSensorStatus('unavailable');
      setSourceMode('prerecorded');
      setSensorMessage('DeviceMotion sensors are unavailable in this browser. Use the prerecorded fallback below.');
      return;
    }
    if (!window.isSecureContext) {
      setSensorStatus('insecure');
      setSourceMode('prerecorded');
      setSensorMessage('Live motion sensors require HTTPS. Open this exhibition over HTTPS or use the prerecorded fallback.');
      return;
    }

    setSensorStatus('requesting');
    setSensorMessage('Requesting motion sensor permission...');

    try {
      const dm = DeviceMotionEvent as DeviceMotionEventWithPermission;
      if (typeof dm.requestPermission === 'function') {
        const result = await dm.requestPermission();
        if (result !== 'granted') {
          setSensorStatus('denied');
          setSourceMode('prerecorded');
          setSensorMessage('Motion sensor permission was declined. Prerecorded 100 Hz fallback remains available.');
          return;
        }
      }
      resetDetector();
      setSensorStatus('live');
      setSourceMode('live');
      setSensorMessage('Live DeviceMotion active. Use only gentle, smooth hand movements — never hit, drop, or violently shake your phone.');
    } catch {
      setSensorStatus('unavailable');
      setSourceMode('prerecorded');
      setSensorMessage('Could not access DeviceMotion on this device. Prerecorded 100 Hz fallback is active.');
    }
  }

  function switchToPrerecorded(nextPreset?: PresetId) {
    if (nextPreset) setPresetId(nextPreset);
    resetDetector();
    setSourceMode('prerecorded');
    setAccelChannel('prerecorded');
    setMeasuredHz(100);
    setPlayingFallback(true);
    setSensorMessage('Prerecorded 100 Hz fallback active. All processing runs locally on your device.');
  }

  const activePreset = PRESETS.find((item) => item.id === presetId) ?? PRESETS[0];
  const rateMismatch = sourceMode === 'live' && (measuredHz < 80 || measuredHz > 120);
  const inCooldown = cooldownRemainingMs > 0;

  // Build SVG paths for acceleration and gyroscope charts
  const accelPaths = useMemo(() => {
    const w = 640;
    const h = 150;
    const maxG = 1.2;
    const xAt = (i: number) => (i / (HISTORY_LEN - 1)) * w;
    const yAt = (g: number) => h - Math.min(1, Math.max(0, g / maxG)) * (h - 16) - 8;

    const raw = history.map((p, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(p.accelG).toFixed(1)}`).join(' ');
    const avg = history.map((p, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(p.avgG).toFixed(1)}`).join(' ');
    const thresholdY = yAt(thresholdG);
    const triggers = history
      .map((p, i) => (p.triggered ? { x: xAt(i), y: yAt(p.avgG) } : null))
      .filter((item): item is { x: number; y: number } => item !== null);
    return { raw, avg, thresholdY, triggers };
  }, [history, thresholdG]);

  const gyroPath = useMemo(() => {
    const w = 640;
    const h = 110;
    const maxDps = 200;
    const xAt = (i: number) => (i / (HISTORY_LEN - 1)) * w;
    const yAt = (dps: number) => h - Math.min(1, Math.max(0, dps / maxDps)) * (h - 16) - 8;
    return history.map((p, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(p.gyroDps).toFixed(1)}`).join(' ');
  }, [history]);

  return (
    <section className="exhibit-section imu-challenge" aria-labelledby="imu-challenge-title">
      <div className="exhibit-head">
        <div>
          <span className="exhibit-tag">Educational adaptation · Local device only</span>
          <h2 id="imu-challenge-title">IMU Triggering Challenge</h2>
          <p className="exhibit-lead">
            Explore the deterministic 5-sample acceleration magnitude trigger (~0.717 g, 2.0 s cooldown) used to forward
            candidate events for camera review.
          </p>
        </div>
        <div className={`imu-state-pill ${inCooldown ? 'is-triggered' : ''}`} role="status" aria-live="polite">
          {inCooldown
            ? `Candidate trigger · Cooldown ${(cooldownRemainingMs / 1000).toFixed(1)} s`
            : 'Monitoring linear acceleration'}
        </div>
      </div>

      <div className="imu-notices">
        <p className="imu-notice imu-notice--disclaimer">
          <strong>Scientific note:</strong> This browser exhibit is an <strong>educational adaptation</strong> of the V2
          IMU detector, not physical validation of the original research model. An IMU trigger alone never confirms an
          accident — it only forwards a candidate to camera AI and roadside consensus.
        </p>
        <p className="imu-notice imu-notice--safety">
          <strong>Device safety:</strong> When using live phone sensors, use <strong>only gentle, smooth movements</strong>{' '}
          (such as smoothly lifting or tilting your phone). Do not hit, drop, throw, or violently shake your phone.
        </p>
      </div>

      <div className="imu-controls-bar">
        <div className="button-row">
          <button
            type="button"
            className={sourceMode === 'live' ? 'btn-active' : 'btn-gold'}
            onClick={() => void enableLiveSensors()}
          >
            {sensorStatus === 'requesting' ? 'Requesting permission…' : 'Enable live motion sensors'}
          </button>
          <button
            type="button"
            className={sourceMode === 'prerecorded' ? 'btn-active' : ''}
            onClick={() => switchToPrerecorded()}
          >
            Use prerecorded fallback
          </button>
          {sourceMode === 'prerecorded' && (
            <button type="button" onClick={() => setPlayingFallback((p) => !p)}>
              {playingFallback ? 'Pause playback' : 'Resume playback'}
            </button>
          )}
          <button type="button" onClick={resetDetector}>Reset</button>
        </div>

        <label className="imu-threshold-control">
          <span>Detector threshold: <strong>{thresholdG.toFixed(3)} g</strong></span>
          <input
            type="range"
            min="0.25"
            max="1.00"
            step="0.005"
            value={thresholdG}
            onChange={(event) => setThresholdG(Number(event.target.value))}
          />
          {Math.abs(thresholdG - DEFAULT_THRESHOLD_G) > 0.001 && (
            <button type="button" className="btn-inline" onClick={() => setThresholdG(DEFAULT_THRESHOLD_G)}>
              Reset 0.717 g
            </button>
          )}
        </label>
      </div>

      <p className="imu-status-line" role="status">{sensorMessage}</p>

      {rateMismatch && (
        <p className="imu-rate-warning" role="status">
          Sampling-rate notice: your device is reporting ~{measuredHz} Hz instead of the research model&apos;s 100 Hz
          rate, so the 5-sample window covers ~{((5 / Math.max(1, measuredHz)) * 1000).toFixed(0)} ms rather than 50 ms.
        </p>
      )}

      {sourceMode === 'prerecorded' && (
        <div className="imu-presets" role="group" aria-label="Prerecorded signal presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              aria-pressed={preset.id === presetId}
              className={preset.id === presetId ? 'preset-card is-selected' : 'preset-card'}
              onClick={() => switchToPrerecorded(preset.id)}
            >
              <strong>{preset.label}</strong>
              <span>{preset.summary}</span>
            </button>
          ))}
        </div>
      )}

      <div className="imu-readouts">
        <div className="imu-metric">
          <span>5-sample accel mean (V2 input)</span>
          <strong className={latestAccel.avg >= thresholdG ? 'is-alert' : ''}>{latestAccel.avg.toFixed(3)} g</strong>
          <small>
            Channel: {accelChannel === 'linear' ? 'Linear accel' : accelChannel === 'gravity-compensated' ? 'Gravity-compensated' : `Prerecorded (${activePreset.label})`}
          </small>
        </div>
        <div className="imu-metric">
          <span>Instantaneous accel</span>
          <strong>{latestAccel.mag.toFixed(3)} g</strong>
          <small>
            X {latestAccel.x.toFixed(2)} · Y {latestAccel.y.toFixed(2)} · Z {latestAccel.z.toFixed(2)} g
          </small>
        </div>
        <div className="imu-metric">
          <span>Gyroscope rate (context only)</span>
          <strong>{latestGyro.mag.toFixed(1)} °/s</strong>
          <small>
            α {latestGyro.alpha.toFixed(0)} · β {latestGyro.beta.toFixed(0)} · γ {latestGyro.gamma.toFixed(0)} °/s
          </small>
        </div>
        <div className="imu-metric">
          <span>Sampling rate &amp; triggers</span>
          <strong>{measuredHz} Hz · {triggerCount}</strong>
          <small>Research target: 100 Hz · 2.0 s cooldown</small>
        </div>
      </div>

      <div className="imu-charts">
        <figure className="imu-chart-card">
          <figcaption>
            <strong>Linear acceleration magnitude &amp; 5-sample average (g)</strong>
            <span>Detector input · threshold {thresholdG.toFixed(3)} g</span>
          </figcaption>
          <svg viewBox="0 0 640 150" role="img" aria-label="Live acceleration magnitude and 5-sample moving average waveform">
            <line x1="0" y1={accelPaths.thresholdY} x2="640" y2={accelPaths.thresholdY} stroke="#FFC079" strokeWidth="1.5" strokeDasharray="6 5" />
            <path d={accelPaths.raw} fill="none" stroke="#5CE1FF" strokeOpacity="0.35" strokeWidth="1.4" />
            <path d={accelPaths.avg} fill="none" stroke="#5CE1FF" strokeWidth="2.6" />
            {accelPaths.triggers.map((pt, idx) => (
              <circle key={idx} cx={pt.x} cy={pt.y} r="5" fill="#FF7988" stroke="#F6EFDC" strokeWidth="1.5" />
            ))}
          </svg>
        </figure>

        <figure className="imu-chart-card">
          <figcaption>
            <strong>Gyroscope angular rate magnitude (°/s)</strong>
            <span>Displayed for motion context only — rotation alone does not trigger the V2 detector</span>
          </figcaption>
          <svg viewBox="0 0 640 110" role="img" aria-label="Live gyroscope angular rate waveform">
            <path d={gyroPath} fill="none" stroke="#D4AF5A" strokeWidth="2.2" />
          </svg>
        </figure>
      </div>
    </section>
  );
}
