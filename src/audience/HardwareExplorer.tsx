import { useState } from 'react';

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

export function HardwareExplorer() {
  const [activeId, setActiveId] = useState<string>('sensor-carrier');
  const [exploded, setExploded] = useState(true);

  const activeLayer = LAYERS.find((layer) => layer.id === activeId) ?? LAYERS[0];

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
        <button type="button" aria-pressed={exploded} onClick={() => setExploded((prev) => !prev)}>
          {exploded ? 'Show assembled stack' : 'Show exploded layers'}
        </button>
      </div>

      <div className="hardware-grid">
        <figure className="hardware-stage">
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
                  onClick={() => setActiveId(layer.id)}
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
          <figcaption>
            Tap any layer or hotspot button to inspect its role. Interactive 3D GLB/glTF enclosure model tracked for
            Mahmoud&apos;s hardware update.
          </figcaption>
        </figure>

        <div className="hardware-detail">
          <div className="layer-buttons" role="group" aria-label="Enclosure layer hotspots">
            {LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                aria-pressed={layer.id === activeId}
                onClick={() => setActiveId(layer.id)}
              >
                <strong>{layer.label}</strong>
                <span>{layer.components}</span>
              </button>
            ))}
          </div>

          <div className="hardware-callout" aria-live="polite">
            <h3>{activeLayer.label}</h3>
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
