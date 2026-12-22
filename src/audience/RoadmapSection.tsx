const ROADMAP_TRACKS = [
  {
    step: '01',
    title: 'On-device Raspberry Pi benchmarks',
    detail: 'Measure Ed25519 signing and verification, camera inference latency, frame rate, and message size directly on both Raspberry Pi 4B and Pi 3B.',
  },
  {
    step: '02',
    title: 'Credential caching & replay resilience',
    detail: 'Evaluate credential caching and parallel verification workers at the RSU, and test rejected forged reports and first-contact replay handling.',
  },
  {
    step: '03',
    title: 'Post-quantum signature evaluation',
    detail: 'Benchmark Falcon-512 / FN-DSA and ML-DSA on embedded hardware and investigate the earlier performance gap.',
  },
  {
    step: '04',
    title: 'Project footage & expanded vision',
    detail: 'Collect project-specific road footage, improve camera models, and extend detection to incidents outside the camera vehicle\'s direct involvement.',
  },
  {
    step: '05',
    title: 'Physical IMU & consensus stress tests',
    detail: 'Validate IMU trigger delay, missed events, and false alarms on physical vehicles, and stress-test roadside voting under packet loss and malicious reports.',
  },
  {
    step: '06',
    title: 'Field forecasting & full twin dashboard',
    detail: 'Field-test traffic forecasting under delayed observations and partial participation, and complete end-to-end monitoring dashboard integration.',
  },
];

const LIMITATIONS = [
  'Camera evaluation uses public dashcam datasets and awaits project-collected footage.',
  'Raspberry Pi 3 runtime has not yet been measured on physical hardware.',
  'Network simulations use IEEE 802.11p with modeled cryptography, while the prototype uses IEEE 802.11s.',
  'Forecasting uses one simulated Sheraton map, and the IMU benchmark uses clips rather than physical vehicle trials.',
];

export function RoadmapSection() {
  return (
    <section className="exhibit-section" aria-labelledby="roadmap-title">
      <div className="exhibit-head">
        <div>
          <span className="exhibit-tag">Graduation Project 2 · Six approved directions</span>
          <h2 id="roadmap-title">Graduation Project 2 Roadmap</h2>
          <p className="exhibit-lead">
            The six validation and engineering tracks transitioning our GP1 digital twin from simulation and concept
            prototypes to physical field trials.
          </p>
        </div>
      </div>

      <ol className="roadmap-grid">
        {ROADMAP_TRACKS.map((track) => (
          <li key={track.step} className="roadmap-card">
            <span className="roadmap-step">{track.step}</span>
            <div>
              <h3>{track.title}</h3>
              <p>{track.detail}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="limitations-box">
        <h3>Current GP1 Limitations to Validate</h3>
        <ul>
          {LIMITATIONS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
