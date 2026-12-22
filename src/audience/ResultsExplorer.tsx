import { useState } from 'react';
import { forecastResults, forecastSummary, imuResults, imuSummary } from '../sections/evaluation-omar/results';
import { networkSeries } from '../sections/evaluation-network/networkResults';

type ResultTab = 'forecasting' | 'imu' | 'network' | 'camera';

const CAMERA_METRICS = [
  { label: 'Test samples', value: '5,107', detail: 'Evaluated at 0.77 probability threshold' },
  { label: 'Two-frame AUC', value: '0.782', detail: 'Up from 0.733 single-frame AUC' },
  { label: 'Precision', value: '82.5%', detail: 'False alarm rate 1.9%' },
  { label: 'Recall / F1', value: '21.3% / 33.9%', detail: 'Accuracy 75.5% · 558 KB TFLite MobileNetV2 0.35' },
];

export function ResultsExplorer() {
  const [tab, setTab] = useState<ResultTab>('forecasting');
  const [selectedSeries, setSelectedSeries] = useState<string>('Ed25519v1');

  const activeNet = networkSeries.find((s) => s.key === selectedSeries) ?? networkSeries[0];
  const maxMae = Math.max(...forecastResults.map((r) => r.mae));

  return (
    <section className="exhibit-section" aria-labelledby="results-explorer-title">
      <div className="exhibit-head">
        <div>
          <span className="exhibit-tag">Approved measurements · Content-locked</span>
          <h2 id="results-explorer-title">Experimental Results</h2>
          <p className="exhibit-lead">
            Inspect the project&apos;s measured benchmarks across traffic forecasting, IMU triggering, V2I
            authentication capacity, and camera classification — alongside each study&apos;s explicit caveats.
          </p>
        </div>
      </div>

      <div className="subtabs" role="tablist" aria-label="Experimental result domains">
        <button type="button" role="tab" aria-selected={tab === 'forecasting'} onClick={() => setTab('forecasting')}>
          Traffic Forecasting
        </button>
        <button type="button" role="tab" aria-selected={tab === 'imu'} onClick={() => setTab('imu')}>
          IMU Benchmark
        </button>
        <button type="button" role="tab" aria-selected={tab === 'network'} onClick={() => setTab('network')}>
          V2I Authentication
        </button>
        <button type="button" role="tab" aria-selected={tab === 'camera'} onClick={() => setTab('camera')}>
          Camera AI (Provisional)
        </button>
      </div>

      {tab === 'forecasting' && (
        <div className="result-panel">
          <div className="result-summary-strip">
            <div><span>Selected model</span><strong>Spatial LSTM · 3.268 m/s MAE</strong></div>
            <div><span>RMSE</span><strong>{forecastSummary.rmse} m/s</strong></div>
            <div><span>vs Persistence</span><strong>−{forecastSummary.baselineReduction}% MAE</strong></div>
            <div><span>Held-out windows</span><strong>{forecastSummary.windows.toLocaleString('en-US')} ({forecastSummary.availability}%)</strong></div>
          </div>

          <div className="bar-list" role="list" aria-label="Forecasting MAE comparison, lower is better">
            {forecastResults.map((row) => {
              const selected = row.model === 'Spatial LSTM';
              return (
                <div key={row.model} className={`bar-item ${selected ? 'is-highlight' : ''}`} role="listitem">
                  <span className="bar-label">{row.model}</span>
                  <div className="bar-rail">
                    <div className="bar-value-fill" style={{ width: `${(row.mae / maxMae) * 100}%` }} />
                  </div>
                  <strong className="bar-num">{row.mae.toFixed(3)} m/s</strong>
                </div>
              );
            })}
          </div>

          <p className="result-caveat">
            Zero-based MAE axis (lower is better). Road-only LSTM MAE is {forecastSummary.roadOnly} m/s, so adding
            neighboring-road inputs lowers MAE by ~{forecastSummary.spatialReduction}%. Evaluated across 30 SUMO runs
            (18/6/6 train/val/test, 40 learned-model fits) on one simulated map; real-world generalization awaits field tests.
          </p>
        </div>
      )}

      {tab === 'imu' && (
        <div className="result-panel">
          <div className="result-summary-strip">
            <div><span>Benchmark clips</span><strong>{imuSummary.clips.toLocaleString('en-US')}</strong></div>
            <div><span>Crash clips</span><strong>{imuSummary.crashes.toLocaleString('en-US')}</strong></div>
            <div><span>Detected by V2</span><strong>{imuSummary.detected.toLocaleString('en-US')}</strong></div>
            <div><span>Additional crashes vs V1</span><strong>+{imuSummary.additional}</strong></div>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Measure</th>
                  <th>V1</th>
                  <th>V2</th>
                </tr>
              </thead>
              <tbody>
                {imuResults.map((row) => (
                  <tr key={row.measure}>
                    <td>{row.measure}</td>
                    <td>{row.unit ? `${row.v1.toFixed(2)}${row.unit}` : row.v1}</td>
                    <td><strong>{row.unit ? `${row.v2.toFixed(2)}${row.unit}` : row.v2}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="result-caveat">
            Greater crash recall (95.52% vs 89.81%) comes with higher normal activation (8.21% vs 5.42%) and lower
            precision (71.88% vs 78.70%). V2 was evaluated retrospectively on a previously accessed clip benchmark;
            independent and physical vehicle validation remain pending.
          </p>
        </div>
      )}

      {tab === 'network' && (
        <div className="result-panel">
          <div className="result-summary-strip">
            <div><span>Monte Carlo runs</span><strong>10,650 (150 / point)</strong></div>
            <div><span>Limits</span><strong>p95 &lt; 100 ms · Loss &lt; 10% (≤80 m)</strong></div>
            <div><span>Capacity (V1 / ECDSA+cert / ECDSA)</span><strong>~25 / ~37 / ~68 cars</strong></div>
          </div>

          <div className="button-row series-picker" role="group" aria-label="Authentication protocol series">
            {networkSeries.map((series) => (
              <button
                key={series.key}
                type="button"
                aria-pressed={series.key === selectedSeries}
                onClick={() => setSelectedSeries(series.key)}
              >
                {series.name}
              </button>
            ))}
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mean vehicles</th>
                  <th>Packet loss (≤80 m)</th>
                  <th>Mean p95 delay</th>
                  <th>Within limits?</th>
                </tr>
              </thead>
              <tbody>
                {activeNet.vehicles.map((veh, idx) => {
                  const loss = activeNet.loss[idx];
                  const delay = activeNet.delay[idx];
                  const ok = loss < 10 && delay < 100;
                  return (
                    <tr key={veh}>
                      <td>{veh.toFixed(1)}</td>
                      <td>{loss.toFixed(1)}%</td>
                      <td>{delay >= 1000 ? `${(delay / 1000).toFixed(2)} s` : `${delay.toFixed(2)} ms`}</td>
                      <td className={ok ? 'status-good' : 'status-warn'}>{ok ? 'Yes' : 'Exceeded'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="result-caveat">
            SUMO + OMNeT++/Veins simulation on the AAST Sheraton map (IEEE 802.11p, 10 beacons/s/vehicle, ~300 m RSU
            range). PC cryptographic timings multiplied by 20 model embedded load; physical Raspberry Pi benchmarks and
            credential caching are planned for GP2.
          </p>
        </div>
      )}

      {tab === 'camera' && (
        <div className="result-panel">
          <div className="metric-cards">
            {CAMERA_METRICS.map((item) => (
              <article key={item.label} className="info-card">
                <span className="info-label">{item.label}</span>
                <strong className="info-value">{item.value}</strong>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
          <p className="result-caveat">
            Provisional results: two-frame 160×160 six-channel input (current frame + 0.2 s earlier), 0.77 threshold in
            5 of 8 frames with 15 s cooldown, YOLOv8n proposed for vehicle localization. Three source clips peaked at
            0.55, 0.44, and 0.15 (none met 0.77). Crashes outside the camera vehicle&apos;s direct involvement remain a
            key limitation.
          </p>
        </div>
      )}
    </section>
  );
}
