import { useState, useEffect, useRef, useCallback } from 'react';
import { ThreeEnclosure, ENCLOSURE_HOTSPOTS, type HotspotDef } from '../components/ThreeEnclosure';
import { ThreeHardwareComponents, HARDWARE_COMPONENTS, type ComponentId } from '../components/ThreeHardwareComponents';

interface LayerItem {
  id: string;
  label: string;
  components: string;
  summary: string;
  assembledY: number;
  explodedY: number;
}

const LAYERS: LayerItem[] = [
  {
    id: 'top-shell',
    label: '1. Top shell & GPS window',
    components: 'Sky-view GPS aperture',
    summary: 'Protective upper housing with a dedicated window exposing the NEO-7 GPS antenna to the sky.',
    assembledY: 84,
    explodedY: 42,
  },
  {
    id: 'sensor-carrier',
    label: '2. Sensor carrier plate',
    components: 'MPU6050 IMU · NEO-7 GPS · LCD & Buzzer interface',
    summary: 'Rigid mounting plate holding the MPU6050 motion/impact sensor and NEO-7 GPS for position and speed.',
    assembledY: 120,
    explodedY: 112,
  },
  {
    id: 'compute-layer',
    label: '3. Raspberry Pi compute layer',
    components: 'Raspberry Pi 4B (Vehicle 1) / Pi 3B (Vehicle 2)',
    summary: 'Runs local sensing, candidate triggering, message signing, and driver status output to the LCD and buzzer.',
    assembledY: 156,
    explodedY: 182,
  },
  {
    id: 'camera-base',
    label: '4. Camera & power base',
    components: 'Road-facing camera · Power regulation',
    summary: 'Lower structural base housing the forward-facing road camera and regulated power supply components.',
    assembledY: 192,
    explodedY: 252,
  },
];

const COMPONENTS = [
  { name: 'Raspberry Pi 4B / 3B', role: 'Vehicle 1 uses Pi 4B; Vehicle 2 uses Pi 3B for edge processing and status display.' },
  { name: 'MPU6050 IMU', role: 'Measures 3-axis acceleration and angular motion for impact/candidate triggering.' },
  { name: 'NEO-7 GPS', role: 'Provides vehicle position and speed telemetry for digital twin reconstruction.' },
  { name: 'LCD & Buzzer', role: 'Delivers visual driver status and immediate audible accident warnings.' },
  { name: 'Road-facing Camera', role: 'Captures visual frames for two-frame MobileNetV2 verification and evidence.' },
  { name: 'Reused Roadside Router', role: 'Provides roadside Wi-Fi and local IEEE 802.11s bridging, forwarding verified reports over TLS to the backend.' },
];

function shouldUseWebGL(): boolean {
  if (typeof window === 'undefined' || !window.WebGLRenderingContext) return false;
  // Constrained mobile device heuristic: keep the lightweight SVG schematic instead of WebGL.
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

export function HardwareExplorer() {
  const [activeId, setActiveId] = useState<string>('sensor-carrier');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [exploded, setExploded] = useState(false);
  const [activeComponentId, setActiveComponentId] = useState<ComponentId>('raspberry-pi');
  const [componentsOverview, setComponentsOverview] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const checked = useRef(false);

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    const ok = shouldUseWebGL();
    setWebgl(ok);
    if (!ok) setFallbackReason('WebGL unavailable or constrained device detected');
  }, []);

  const activeLayer = LAYERS.find((layer) => layer.id === activeId) ?? LAYERS[0];
  const activeHotspot: HotspotDef | undefined = activeHotspotId
    ? ENCLOSURE_HOTSPOTS.find((h) => h.id === activeHotspotId)
    : undefined;

  const handleHotspot = useCallback((id: string) => {
    const def = ENCLOSURE_HOTSPOTS.find((h) => h.id === id);
    if (!def) return;
    setActiveHotspotId(def.id);
    setActiveId(def.layer);
  }, []);

  const handleLayerSelect = useCallback((layerId: string) => {
    setActiveId(layerId);
    setActiveHotspotId((prev) => {
      if (!prev) return null;
      const current = ENCLOSURE_HOTSPOTS.find((h) => h.id === prev);
      return current?.layer === layerId ? prev : null;
    });
  }, []);

  const handleFallback = useCallback((reason: string) => {
    setFallbackReason(reason);
    setWebgl(false);
  }, []);

  return (
    <section className="exhibit-section" aria-labelledby="hardware-explorer-title">
      <div className="exhibit-head">
        <div>
          <span className="exhibit-tag">Concept · Not manufactured hardware</span>
          <h2 id="hardware-explorer-title">Hardware Explorer</h2>
          <p className="exhibit-lead">
            Inspect the four-layer vehicle-unit enclosure concept and the roadside communication chain connecting two
            edge nodes to the backend twin.
          </p>
        </div>
      </div>

      <div className="hardware-components" aria-labelledby="hardware-components-3d-title">
        <h3 id="hardware-components-3d-title">Core Hardware Components (3D)</h3>
        <div className="hardware-grid">
          <figure className="hardware-stage">
            {webgl === null ? (
              <div className="enclosure-loading-placeholder" role="status">
                Loading offline 3D hardware components…
              </div>
            ) : webgl ? (
              <ThreeHardwareComponents
                activeId={activeComponentId}
                overview={componentsOverview}
                onSelect={(id) => {
                  setActiveComponentId(id);
                  setComponentsOverview(false);
                }}
                onFallback={handleFallback}
              />
            ) : (
              <svg
                viewBox="0 0 440 310"
                role="img"
                aria-label="Schematic overview of the six vehicle-unit hardware components"
              >
                {HARDWARE_COMPONENTS.map((item, i) => {
                  const col = i % 3;
                  const row = Math.floor(i / 3);
                  const x = 30 + col * 132;
                  const y = 36 + row * 124;
                  const selected = item.id === activeComponentId;
                  return (
                    <g
                      key={item.id}
                      transform={`translate(${x} ${y})`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setActiveComponentId(item.id);
                        setComponentsOverview(false);
                      }}
                    >
                      <rect
                        width="114"
                        height="92"
                        rx="8"
                        fill={selected ? 'rgba(212, 175, 90, 0.85)' : 'rgba(26, 52, 88, 0.88)'}
                        stroke={selected ? '#F3D98B' : '#5CE1FF'}
                        strokeWidth={selected ? 2.4 : 1.3}
                      />
                      <text
                        x="57"
                        y="46"
                        textAnchor="middle"
                        fill={selected ? '#071022' : '#F6EFDC'}
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="var(--font-body)"
                      >
                        {item.shortName}
                      </text>
                      <text
                        x="57"
                        y="64"
                        textAnchor="middle"
                        fill={selected ? '#0b1730' : '#9fb0cc'}
                        fontSize="9"
                      >
                        {selected ? 'Selected' : 'Tap to inspect'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}

            <div className="hotspot-chips" role="group" aria-label="3D hardware component selector">
              {HARDWARE_COMPONENTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="hotspot-chip"
                  aria-pressed={item.id === activeComponentId && !componentsOverview}
                  onClick={() => {
                    setActiveComponentId(item.id);
                    setComponentsOverview(false);
                  }}
                >
                  {item.shortName}
                </button>
              ))}
            </div>

            <figcaption>
              {webgl === true
                ? 'Offline 3D component models (WebGL). Drag to rotate, scroll to zoom, or select a component to inspect its role in the project.'
                : `Static schematic fallback${fallbackReason ? ` (${fallbackReason})` : ''}. Tap any component to inspect its role.`}
            </figcaption>
          </figure>

          <div className="hardware-detail">
            <div className="button-row">
              <button
                type="button"
                aria-pressed={componentsOverview}
                onClick={() => setComponentsOverview((prev) => !prev)}
              >
                {componentsOverview ? 'Focus selected component' : 'Show all components'}
              </button>
            </div>
            <div className="layer-buttons" role="group" aria-label="Component importance list">
              {HARDWARE_COMPONENTS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === activeComponentId}
                  onClick={() => {
                    setActiveComponentId(item.id);
                    setComponentsOverview(false);
                  }}
                >
                  <strong>{`${i + 1}. ${item.name}`}</strong>
                  <span>{item.subtitle}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {(() => {
          const current = HARDWARE_COMPONENTS.find((c) => c.id === activeComponentId) ?? HARDWARE_COMPONENTS[0];
          return (
            <div className="hardware-callout hardware-callout--wide" aria-live="polite">
              <div className="hardware-callout-head">
                <h3>{current.name}</h3>
                <span className="hotspot-active-note">{current.subtitle}</span>
              </div>
              <p>{current.importance}</p>
              <dl className="component-breakdown component-breakdown--wide">
                <div>
                  <dt>What is it</dt>
                  <dd>{current.whatIsIt}</dd>
                </div>
                <div>
                  <dt>Why we use it</dt>
                  <dd>{current.whyWeUseIt}</dd>
                </div>
                <div>
                  <dt>How we use it</dt>
                  <dd>{current.howWeUseIt}</dd>
                </div>
              </dl>
              <small>{current.spec}</small>
            </div>
          );
        })()}
      </div>

      <div className="hardware-grid">
        <figure className="hardware-stage">
          {webgl === null ? (
            <div className="enclosure-loading-placeholder" role="status">
              Loading offline 3D enclosure model…
            </div>
          ) : webgl ? (
            <ThreeEnclosure
              exploded={exploded}
              activeId={activeId}
              activeHotspotId={activeHotspotId}
              onHotspot={handleHotspot}
              onLayerHighlight={handleLayerSelect}
              onFallback={handleFallback}
            />
          ) : (
            <svg
              viewBox="0 0 440 340"
              role="img"
              aria-label={`Interactive four-layer vehicle-unit enclosure schematic, ${exploded ? 'exploded' : 'assembled'} view`}
            >
              {LAYERS.map((layer) => {
                const selected = layer.id === activeId;
                const y = exploded ? layer.explodedY : layer.assembledY;
                return (
                  <g
                    key={layer.id}
                    transform={`translate(0 ${y})`}
                    className="hardware-layer-group"
                    onClick={() => handleLayerSelect(layer.id)}
                    style={{ cursor: 'pointer', transition: 'transform 260ms ease' }}
                  >
                    <path
                      d="M74 28 L215 0 L366 26 L225 56 Z"
                      fill={selected ? 'rgba(212, 175, 90, 0.85)' : 'rgba(26, 52, 88, 0.88)'}
                      stroke={selected ? '#F3D98B' : '#5CE1FF'}
                      strokeWidth={selected ? 2.4 : 1.3}
                    />
                    <circle cx="342" cy="26" r="6" fill={selected ? '#5CE1FF' : '#D4AF5A'} />
                    <text
                      x="218"
                      y="32"
                      textAnchor="middle"
                      fill={selected ? '#071022' : '#F6EFDC'}
                      fontSize="11.5"
                      fontWeight="700"
                      fontFamily="var(--font-body)"
                    >
                      {layer.label}
                    </text>
                  </g>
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
              ? 'Offline 3D GLB concept enclosure (WebGL). Drag to rotate, scroll to zoom, or use camera controls and component hotspots. Static SVG schematic shown when WebGL is unavailable.'
              : `Static schematic fallback${fallbackReason ? ` (${fallbackReason})` : ''}. Tap any layer or component hotspot to inspect its role.`}
          </figcaption>
        </figure>

        <div className="hardware-detail">
          <div className="button-row">
            <button type="button" aria-pressed={exploded} onClick={() => setExploded((prev) => !prev)}>
              {exploded ? 'Show assembled stack' : 'Show exploded layers'}
            </button>
          </div>
          <div className="layer-buttons" role="group" aria-label="Enclosure layer controls">
            {LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                aria-pressed={layer.id === activeId}
                onClick={() => handleLayerSelect(layer.id)}
              >
                <strong>{layer.label}</strong>
                <span>{layer.components}</span>
              </button>
            ))}
          </div>

          <div className="hardware-callout" aria-live="polite">
            <h3>{activeLayer.label}</h3>
            {activeHotspot && (
              <p className="hotspot-active-note">
                Selected component: <strong>{activeHotspot.name}</strong> — {activeHotspot.label}
              </p>
            )}
            <p>{activeLayer.summary}</p>
            <small>{activeLayer.components}</small>
          </div>
        </div>
      </div>

      <div className="hardware-components">
        <h3>Vehicle &amp; Roadside Components</h3>
        <div className="component-grid">
          {COMPONENTS.map((item) => (
            <article key={item.name} className="info-card">
              <strong>{item.name}</strong>
              <p>{item.role}</p>
            </article>
          ))}
        </div>
      </div>

      <p className="result-caveat">
        Hardware status: conceptual enclosure and prototype architecture. It does not establish manufacturing,
        certification, or physical crash validation. Prototype links use IEEE 802.11s locally and TLS to the backend,
        while network capacity simulations used IEEE 802.11p.
      </p>
    </section>
  );
}
