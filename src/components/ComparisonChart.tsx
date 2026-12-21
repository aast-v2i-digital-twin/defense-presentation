import { motion } from 'motion/react';
import { forecastResults, forecastSummary, imuResults, imuSummary } from '../sections/evaluation-omar/results';
import { MetricCard } from './MetricCard';

const integer = new Intl.NumberFormat('en-US');

export function ForecastComparison() {
  return <div className="results-grid">
    <figure className="bars">
      <figcaption>Mean absolute error · m/s</figcaption>
      <div className="bar-row" aria-hidden="true">
        <div className="axis">{[0, 1, 2, 3, 4, 5].map((tick) => <span key={tick}>{tick}</span>)}</div>
      </div>
      {forecastResults.map(({ model, mae }, index) => <div className={'bar-row' + (index === 4 ? ' bar-selected' : '')} key={model}>
        <span>{model}</span>
        <div className="bar-track">
          <motion.div aria-hidden="true" className="bar-fill" initial={{ width: 0 }} animate={{ width: (mae / 5 * 100) + '%' }} transition={{ duration: 0.55, delay: index * 0.06 }} />
        </div>
        <strong>{mae.toFixed(3)}</strong>
      </div>)}
    </figure>
    <div className="result-details">
      <MetricCard value={forecastSummary.baselineReduction + '%'} label="lower MAE than persistence" />
      <p>Spatial LSTM RMSE <strong>{forecastSummary.rmse.toFixed(3)} m/s</strong></p>
      <p>Road-only LSTM <strong>{forecastSummary.roadOnly.toFixed(3)} m/s MAE</strong></p>
      <p><strong>≈{forecastSummary.spatialReduction}%</strong> lower MAE with neighboring inputs</p>
      <p><strong>{integer.format(forecastSummary.windows)}</strong> supported held-out windows · <strong>{forecastSummary.availability}%</strong> prediction availability</p>
    </div>
  </div>;
}

export function IMUComparison() {
  return <div className="results-grid">
    <table className="comparison">
      <caption>IMU detector benchmark</caption>
      <thead><tr><th scope="col">Measure</th><th scope="col">V1</th><th scope="col">V2</th></tr></thead>
      <tbody>{imuResults.map(({ measure, v1, v2, unit }) => <tr key={measure}>
        <th scope="row">{measure}</th>
        <td>{v1.toFixed(unit ? 2 : 0)}{unit}</td>
        <td className={measure === 'Crash recall' || !unit ? 'accepted' : 'warning'}>{v2.toFixed(unit ? 2 : 0)}{unit}</td>
      </tr>)}</tbody>
    </table>
    <div className="result-details">
      <MetricCard value={'+' + imuSummary.additional} label="crash clips detected by V2" />
      <p><strong>{integer.format(imuSummary.clips)}</strong> clips · <strong>{integer.format(imuSummary.crashes)}</strong> crash clips</p>
      <p><strong>{integer.format(imuSummary.detected)}</strong> crash clips detected by V2</p>
    </div>
  </div>;
}
