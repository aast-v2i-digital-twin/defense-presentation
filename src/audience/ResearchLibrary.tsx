import { useMemo, useState } from 'react';

interface Paper {
  id: string;
  title: string;
  authors: string;
  venue: string;
  year: number;
  pillar: 'Camera AI' | 'Consensus' | 'Security & PQC' | 'Simulation' | 'Forecasting';
  relevance: string;
  url: string;
}

const PAPERS: Paper[] = [
  {
    id: 'mobilenetv2',
    title: 'MobileNetV2: Inverted Residuals and Linear Bottlenecks',
    authors: 'M. Sandler, A. Howard, M. Zhu, A. Zhmoginov, L.-C. Chen',
    venue: 'IEEE/CVF CVPR',
    year: 2018,
    pillar: 'Camera AI',
    relevance: 'Backbone architecture for our 558 KB TensorFlow Lite two-frame crash classifier (width 0.35, 160×160 six-channel input).',
    url: 'https://doi.org/10.1109/CVPR.2018.00474',
  },
  {
    id: 'raft',
    title: 'In Search of an Understandable Consensus Algorithm (Raft)',
    authors: 'D. Ongaro, J. Ousterhout',
    venue: 'USENIX ATC',
    year: 2014,
    pillar: 'Consensus',
    relevance: 'Inspires our RSU-led roadside voting adaptation that aggregates spatially and temporally filtered vehicle camera reports.',
    url: 'https://www.usenix.org/conference/atc14/technical-sessions/presentation/ongaro',
  },
  {
    id: 'veins',
    title: 'Bidirectionally Coupled Network and Road Traffic Simulation for Improved IVC Analysis (Veins)',
    authors: 'C. Sommer, R. German, F. Dressler',
    venue: 'IEEE Transactions on Mobile Computing',
    year: 2011,
    pillar: 'Simulation',
    relevance: 'Couples OMNeT++ wireless IEEE 802.11p communication with SUMO mobility for our 10,650-run Sheraton RSU capacity study.',
    url: 'https://doi.org/10.1109/TMC.2010.133',
  },
  {
    id: 'sumo',
    title: 'Microscopic Traffic Simulation using SUMO',
    authors: 'P. A. Lopez, M. Behrisch, L. Bieker-Walz, et al.',
    venue: 'IEEE ITSC',
    year: 2018,
    pillar: 'Simulation',
    relevance: 'Generates vehicle trajectories on the AAST Sheraton OpenStreetMap network for both V2I load tests and 30 forecasting runs.',
    url: 'https://doi.org/10.1109/ITSC.2018.8569938',
  },
  {
    id: 'ed25519',
    title: 'Edwards-Curve Digital Signature Algorithm (EdDSA) — RFC 8032',
    authors: 'S. Josefsson, I. Liusvaara (based on Bernstein et al.)',
    venue: 'IETF RFC 8032',
    year: 2017,
    pillar: 'Security & PQC',
    relevance: 'Underpins our V1 pseudonym-credential and vehicle-observation signature scheme evaluated against ECDSA.',
    url: 'https://datatracker.ietf.org/doc/html/rfc8032',
  },
  {
    id: 'mldsa',
    title: 'Module-Lattice-Based Digital Signature Standard (ML-DSA) — FIPS 204',
    authors: 'National Institute of Standards and Technology (NIST)',
    venue: 'NIST FIPS 204',
    year: 2024,
    pillar: 'Security & PQC',
    relevance: 'Post-quantum signature standard planned alongside Falcon-512 / FN-DSA for GP2 Raspberry Pi benchmarking.',
    url: 'https://doi.org/10.6028/NIST.FIPS.204',
  },
  {
    id: 'ieee16092',
    title: 'IEEE Standard for Wireless Access in Vehicular Environments — Security Services (IEEE 1609.2)',
    authors: 'IEEE Vehicular Technology Society',
    venue: 'IEEE Std 1609.2',
    year: 2022,
    pillar: 'Security & PQC',
    relevance: 'Reference architecture for vehicular pseudonym credentials, signed basic safety messages, and certificate overhead.',
    url: 'https://standards.ieee.org/ieee/1609.2/10809/',
  },
  {
    id: 'lstm',
    title: 'Long Short-Term Memory',
    authors: 'S. Hochreiter, J. Schmidhuber',
    venue: 'Neural Computation',
    year: 1997,
    pillar: 'Forecasting',
    relevance: 'Sequence architecture behind our best-performing Spatial LSTM speed-bin forecaster (3.268 m/s MAE, 24.3% below persistence).',
    url: 'https://doi.org/10.1162/neco.1997.9.8.1735',
  },
];

const PILLARS = ['All', 'Camera AI', 'Consensus', 'Security & PQC', 'Simulation', 'Forecasting'] as const;

export function ResearchLibrary() {
  const [query, setQuery] = useState('');
  const [pillar, setPillar] = useState<(typeof PILLARS)[number]>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PAPERS.filter((paper) => {
      if (pillar !== 'All' && paper.pillar !== pillar) return false;
      if (!q) return true;
      return (
        paper.title.toLowerCase().includes(q)
        || paper.authors.toLowerCase().includes(q)
        || paper.relevance.toLowerCase().includes(q)
        || paper.pillar.toLowerCase().includes(q)
      );
    });
  }, [query, pillar]);

  return (
    <section className="exhibit-section" aria-labelledby="research-library-title">
      <div className="exhibit-head">
        <div>
          <span className="exhibit-tag">Foundational references · Local index</span>
          <h2 id="research-library-title">Research-Paper Library</h2>
          <p className="exhibit-lead">
            Browse the peer-reviewed papers and standards underpinning our digital twin, edge vision, consensus,
            cryptography, and traffic forecasting modules.
          </p>
        </div>
      </div>

      <div className="library-controls">
        <label className="library-search">
          <span className="sr-only">Search papers</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by topic, author, or standard…"
          />
        </label>
        <div className="button-row" role="group" aria-label="Filter papers by pillar">
          {PILLARS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={pillar === item}
              onClick={() => setPillar(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="result-caveat">No papers match &ldquo;{query}&rdquo;. Clear the search filter to view all references.</p>
      ) : (
        <div className="paper-grid">
          {filtered.map((paper) => (
            <article key={paper.id} className="paper-card">
              <div className="paper-meta">
                <span className="paper-pillar">{paper.pillar}</span>
                <span>{paper.venue} · {paper.year}</span>
              </div>
              <h3>{paper.title}</h3>
              <p className="paper-authors">{paper.authors}</p>
              <p className="paper-relevance">{paper.relevance}</p>
              <a className="paper-link" href={paper.url} target="_blank" rel="noopener noreferrer">
                Open reference record ↗
              </a>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
