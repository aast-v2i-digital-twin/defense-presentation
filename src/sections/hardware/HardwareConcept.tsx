import { useState, useEffect, useRef, useCallback, useId } from 'react';
import { ThreeEnclosure, ENCLOSURE_HOTSPOTS, type HotspotDef, type LayerId } from '../../components/ThreeEnclosure';

const LAYERS: { id: LayerId; label: string; description: string; y: number; h: number }[] = [
  { id: 'top-shell', label: 'Top shell and GPS window', description: 'The window exposes the GPS antenna to the sky.', y: 340, h: 58 },
  { id: 'sensor-carrier', label: 'Sensor carrier plate', description: 'Carries the MPU6050 and NEO-7 GPS.', y: 411, h: 68 },
  { id: 'compute-layer', label: 'Raspberry Pi compute layer', description: 'Pi 4B in Vehicle 1 and Pi 3B in Vehicle 2.', y: 472, h: 57 },
  { id: 'camera-base', label: 'Camera and power base', description: 'Houses the road-facing camera and power components.', y: 519, h: 64 },
];

function shouldUseWebGL(): boolean {
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 1) return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function HardwareConcept({ audience, preview, step }: { audience: boolean; preview: boolean; step: number }) {
  const [selection, setSelection] = useState<number | null>(null);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [exploded, setExploded] = useState(step > 0);
  const [missing, setMissing] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const checked = useRef(false);
  const clipping = useId();

  useEffect(() => {
    if (preview || checked.current) return;
    checked.current = true;
    const ok = shouldUseWebGL();
    setWebgl(ok);
    if (!ok) setFallbackReason('WebGL unavailable or constrained device detected');
  }, [preview]);

  // Follow presentation step changes when the user hasn't manually overridden the layer.
  // Step 0 shows the assembled chassis; step 1+ explodes the layers.
  useEffect(() => {
    setSelection(null);
    setActiveHotspotId(null);
    setExploded(step > 0);
  }, [step]);

  const active = selection ?? Math.min(step, LAYERS.length - 1);
  const layer = LAYERS[active];
  const activeHotspot: HotspotDef | undefined = activeHotspotId
    ? ENCLOSURE_HOTSPOTS.find((h) => h.id === activeHotspotId)
    : undefined;

  const handleHotspot = useCallback((id: string) => {
    const def = ENCLOSURE_HOTSPOTS.find((h) => h.id === id);
    if (!def) return;
    setActiveHotspotId(def.id);
    const idx = LAYERS.findIndex((item) => item.id === def.layer);
    if (idx >= 0) setSelection(idx);
  }, []);

  const handleLayerHighlight = useCallback((layerId: string) => {
    const idx = LAYERS.findIndex((item) => item.id === layerId);
    if (idx >= 0) {
      setSelection(idx);
      setActiveHotspotId((prev) => {
        if (!prev) return null;
        const current = ENCLOSURE_HOTSPOTS.find((h) => h.id === prev);
        return current?.layer === layerId ? prev : null;
      });
    }
  }, []);

  const handleFallback = useCallback((reason: string) => {
    setFallbackReason(reason);
    setWebgl(false);
  }, []);

  if (audience || (!preview && webgl !== false)) {
    return (
      // Mouse clicks must not take focus on the projector, or the arrow keys stop changing slides.
      <div className="exhibit-split enclosure-exhibit" onMouseDown={audience ? undefined : (event) => event.preventDefault()}>
        <figure className="enclosure-plate">
          {webgl === null ? (
            <div className="enclosure-loading-placeholder" role="status">
              Loading offline 3D enclosure model…
            </div>
          ) : webgl ? (
            <ThreeEnclosure
              exploded={exploded}
              activeId={layer.id}
              activeHotspotId={activeHotspotId}
              onHotspot={handleHotspot}
              onLayerHighlight={handleLayerHighlight}
              onFallback={handleFallback}
            />
          ) : (
            <svg
              viewBox="0 0 450 330"
              role="img"
              aria-label={`Interactive four-layer enclosure schematic, ${exploded ? 'exploded' : 'assembled'} view`}
            >
              {LAYERS.map((item, i) => {
                const y = exploded ? 52 + i * 62 : 100 + i * 28;
                return (
                  <path
                    key={item.id}
                    d={`M70 ${y}l125 -30 150 28-121 35z`}
                    fill={active === i ? '#d4af5a' : '#223e5f'}
                    stroke={active === i ? '#f3d98b' : '#5ce1ff'}
                    strokeWidth={active === i ? '2.4' : '1.4'}
                    style={{ cursor: 'pointer', transition: 'all 260ms ease' }}
                    onClick={() => handleLayerHighlight(item.id)}
                  />
                );
              })}
            </svg>
          )}

          <div className="hotspot-chips" role="group" aria-label="Enclosure component hotspots">
            {ENCLOSURE_HOTSPOTS.map((spot) => (
              <button
                key={spot.id}
                type="button"
                className="hotspot-chip"
                aria-pressed={activeHotspotId === spot.id}
                onClick={() => handleHotspot(spot.id)}
              >
                {spot.name}
              </button>
            ))}
          </div>

          <figcaption>
            {webgl === true
              ? 'Enclosure design concept · interactive offline 3D GLB model (WebGL).'
              : `Enclosure design concept · static schematic fallback${fallbackReason ? ` (${fallbackReason})` : ''}.`}
          </figcaption>
        </figure>

        <div className="exhibit-aside">
          <div className="button-row" style={{ marginBottom: '0.6rem' }}>
            <button type="button" aria-pressed={exploded} onClick={() => setExploded((prev) => !prev)}>
              {exploded ? 'Show assembled stack' : 'Show exploded layers'}
            </button>
          </div>
          <h2>Four-layer assembly</h2>
          <ol className="layer-select">
            {LAYERS.map(({ id, label }, i) => (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={active === i}
                  onClick={() => handleLayerHighlight(id)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ol>
          {activeHotspot && (
            <p className="hotspot-active-note">
              Selected component: <strong>{activeHotspot.name}</strong> — {activeHotspot.label}
            </p>
          )}
          <p aria-live="polite">{layer.description}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="exhibit-split enclosure-exhibit">
      <figure className="enclosure-plate">
        {missing ? (
          <svg viewBox="0 0 450 330" role="img" aria-label="Schematic of four enclosure layers">
            {[72, 127, 182, 237].map((y, i) => (
              <path
                key={y}
                d={`M70 ${y}l125 -30 150 28-121 35z`}
                fill={active === i ? '#d4af5a' : '#223e5f'}
                stroke="#9fb0cc"
                strokeWidth="2"
              />
            ))}
          </svg>
        ) : (
          <svg
            className="original-enclosure"
            viewBox="94 335 176 252"
            role="img"
            aria-label="Original four-layer enclosure illustration, focused on the exploded view"
          >
            <defs>
              <clipPath id={clipping}>
                <rect x="94" y="335" width="176" height="252" />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipping})`}>
              <image href="./evidence/enclosure.jpeg" width="1076" height="605" onError={() => setMissing(true)} />
              <rect x="103" y={layer.y} width="160" height={layer.h} fill="none" stroke="#a8823a" strokeWidth="2.3" rx="3" />
            </g>
          </svg>
        )}
        <figcaption>Enclosure design concept · {missing ? 'schematic' : 'original assembly detail'}</figcaption>
      </figure>
      <div className="exhibit-aside">
        <h2>Four-layer assembly</h2>
        <ol className="layer-select">
          {LAYERS.map(({ label }, i) => (
            <li key={label}>
              <button type="button" aria-pressed={active === i} onClick={() => setSelection(i)}>
                {label}
              </button>
            </li>
          ))}
        </ol>
        <p aria-live="polite">{layer.description}</p>
      </div>
    </div>
  );
}
