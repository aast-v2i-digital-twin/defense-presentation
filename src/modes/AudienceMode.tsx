import { useEffect, useState } from 'react';
import { UniversityBranding } from '../components/UniversityBranding';
import { fromHash, move, type Direction, type Position } from '../engine/Navigation';
import { scenes } from '../engine/SceneRegistry';
import { ImuChallenge } from '../audience/ImuChallenge';
import { PresentationExplorer } from '../audience/PresentationExplorer';
import { ResultsExplorer } from '../audience/ResultsExplorer';
import { HardwareExplorer } from '../audience/HardwareExplorer';
import { ResearchLibrary } from '../audience/ResearchLibrary';
import { RoadmapSection } from '../audience/RoadmapSection';

type HubTab = 'overview' | 'imu' | 'presentation' | 'results' | 'hardware' | 'papers' | 'roadmap';

const HUB_TABS: Array<{ id: HubTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'imu', label: 'IMU Challenge' },
  { id: 'presentation', label: 'Presentation' },
  { id: 'results', label: 'Results' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'papers', label: 'Papers' },
  { id: 'roadmap', label: 'GP2 Roadmap' },
];

const SCENE_IDS = new Set(scenes.map((scene) => scene.id));

function parseAudienceHash(rawHash: string): { tab: HubTab; position: Position } {
  const fragment = rawHash.replace(/^#/, '');
  const [head] = fragment.split('/');
  if (head && SCENE_IDS.has(head)) {
    return { tab: 'presentation', position: fromHash(scenes, fragment) };
  }
  if (HUB_TABS.some((item) => item.id === head)) {
    return { tab: head as HubTab, position: { index: 0, step: 0 } };
  }
  return { tab: 'overview', position: { index: 0, step: 0 } };
}

export function AudienceMode() {
  const [route, setRoute] = useState(() => parseAudienceHash(location.hash));

  useEffect(() => {
    function followHash() {
      setRoute(parseAudienceHash(location.hash));
    }
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, []);

  function openTab(tab: HubTab) {
    if (tab === 'presentation') {
      const target = scenes[route.position.index] ?? scenes[0];
      location.hash = `${target.id}/${route.position.step}`;
    } else {
      location.hash = tab;
    }
    window.scrollTo(0, 0);
  }

  function go(next: Position) {
    location.hash = scenes[next.index].id + '/' + next.step;
    if (next.index !== route.position.index) window.scrollTo(0, 0);
  }

  function navigate(direction: Direction, wholeScene = false) {
    go(move(scenes, route.position, direction, wholeScene));
  }

  const invitationHref = location.pathname.includes('/exhibition') ? '../' : 'https://aast-v2i-digital-twin.github.io/digital-twin/';

  return (
    <main className="audience-hub">
      <header className="hub-header">
        <div className="hub-header-inner">
          <div className="hub-brand">
            <UniversityBranding />
            <div className="hub-brand-text">
              <span className="hub-kicker">AASTMT · CCIT · Graduation Project 1</span>
              <h1>Secure V2I Digital Twin</h1>
            </div>
          </div>
          <a className="hub-invite-link" href={invitationHref}>
            ← Defense Invitation
          </a>
        </div>

        <nav className="hub-tabs" aria-label="Exhibition sections">
          {HUB_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={route.tab === item.id ? 'page' : undefined}
              className={route.tab === item.id ? 'hub-tab is-active' : 'hub-tab'}
              onClick={() => openTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="hub-content">
        {route.tab === 'overview' && (
          <section className="exhibit-section hub-overview" aria-labelledby="hub-overview-title">
            <div className="hub-hero">
              <span className="exhibit-tag">Public Project Exhibition · Local &amp; Independent</span>
              <h2 id="hub-overview-title">
                Vehicle-to-Infrastructure Digital Twin &amp; AI Accident Detection
              </h2>
              <p className="exhibit-lead">
                Explore the approved defense presentation, try the educational IMU triggering challenge on your own
                device, inspect our measured simulation and AI results, examine the hardware architecture, and review
                the Graduation Project 2 roadmap.
              </p>
              <div className="button-row">
                <button type="button" className="btn-gold" onClick={() => openTab('imu')}>
                  Try IMU Triggering Challenge
                </button>
                <button type="button" onClick={() => openTab('presentation')}>
                  Open Presentation Explorer
                </button>
              </div>
            </div>

            <div className="hub-pillars">
              <article className="hub-card">
                <span className="hub-card-tag">Interactive · DeviceMotion</span>
                <h3>IMU Triggering Challenge</h3>
                <p>
                  Test the deterministic 5-sample acceleration trigger (~0.717 g, 2 s cooldown) with gentle phone
                  motion or prerecorded 100 Hz signals.
                </p>
                <button type="button" onClick={() => openTab('imu')}>Open IMU Challenge</button>
              </article>

              <article className="hub-card">
                <span className="hub-card-tag">36-Minute Approved Deck</span>
                <h3>Presentation Explorer</h3>
                <p>
                  Step through all eight defense sections — camera AI, Raft-inspired consensus, protocols, Sheraton
                  simulation, forecasting, and hardware.
                </p>
                <button type="button" onClick={() => openTab('presentation')}>Browse Scenes</button>
              </article>

              <article className="hub-card">
                <span className="hub-card-tag">Measured Benchmarks</span>
                <h3>Experimental Results</h3>
                <p>
                  Inspect Spatial LSTM forecasting (−24.3% MAE), IMU V2 recall (95.52%), 10,650-run V2I capacity, and
                  provisional camera metrics.
                </p>
                <button type="button" onClick={() => openTab('results')}>Inspect Results</button>
              </article>

              <article className="hub-card">
                <span className="hub-card-tag">Concept Architecture</span>
                <h3>Hardware Explorer</h3>
                <p>
                  Explore the four-layer vehicle-unit enclosure concept (Raspberry Pi 4B/3B, MPU6050, NEO-7 GPS, camera)
                  and roadside 802.11s/TLS link.
                </p>
                <button type="button" onClick={() => openTab('hardware')}>Inspect Hardware</button>
              </article>

              <article className="hub-card">
                <span className="hub-card-tag">Peer-Reviewed Foundations</span>
                <h3>Research-Paper Library</h3>
                <p>
                  Filter and search the foundational papers and standards behind MobileNetV2, Raft, Veins, SUMO,
                  Ed25519, ML-DSA, and LSTM forecasting.
                </p>
                <button type="button" onClick={() => openTab('papers')}>Open Library</button>
              </article>

              <article className="hub-card">
                <span className="hub-card-tag">Six Validation Tracks</span>
                <h3>Graduation Project 2 Roadmap</h3>
                <p>
                  Review the six engineering tracks moving our work from simulation and concept hardware to field
                  validation and post-quantum benchmarks.
                </p>
                <button type="button" onClick={() => openTab('roadmap')}>View Roadmap</button>
              </article>
            </div>
          </section>
        )}

        {route.tab === 'imu' && <ImuChallenge />}

        {route.tab === 'presentation' && (
          <div className="audience">
            <PresentationExplorer position={route.position} go={go} navigate={navigate} />
          </div>
        )}

        {route.tab === 'results' && <ResultsExplorer />}
        {route.tab === 'hardware' && <HardwareExplorer />}
        {route.tab === 'papers' && <ResearchLibrary />}
        {route.tab === 'roadmap' && <RoadmapSection />}
      </div>

      <footer className="hub-footer">
        <p>
          Arab Academy for Science, Technology &amp; Maritime Transport · College of Computing and Information
          Technology
        </p>
        <p className="hub-footer-note">
          All exhibition interactions run locally on your device. No tracking, polls, or backend data collection.
        </p>
      </footer>
    </main>
  );
}
