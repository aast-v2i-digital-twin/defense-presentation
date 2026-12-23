import { motion, useReducedMotion } from 'motion/react';
import { forecastResults, forecastSummary, imuResults, imuSummary } from '../sections/evaluation-omar/results';
import { MetricCard } from './MetricCard';
import { cinemaMove } from './cinematicMotion';

const integer = new Intl.NumberFormat('en-US');

export function ForecastComparison() {
  const reduced = Boolean(useReducedMotion());
  return (
    <div className="results-grid">
      <figure className="bars">
        <figcaption>Mean absolute error (MAE · m/s · zero-based axis · lower is better)</figcaption>
        <div className="bar-row" aria-hidden="true">
          <div className="axis">
            {[0, 1, 2, 3, 4, 5].map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>
        </div>
        {forecastResults.map(({ model, mae }, index) => (
          <div className={'bar-row' + (index === 4 ? ' bar-selected' : '')} key={model}>
            <span>{model}</span>
            <div className="bar-track">
              <motion.div
                aria-hidden="true"
                className="bar-fill"
                style={{ width: (mae / 5) * 100 + '%', originX: 0 }}
                initial={reduced ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={reduced ? { duration: 0 } : { ...cinemaMove, delay: index * 0.08 }}
              />
            </div>
            <strong>{mae.toFixed(3)}</strong>
          </div>
        ))}
      </figure>
      <div className="result-details">
        <MetricCard value={`−${forecastSummary.baselineReduction}%`} label="lower MAE than persistence" />
        <p>
          Spatial LSTM RMSE <strong>{forecastSummary.rmse.toFixed(3)} m/s</strong>
        </p>
        <p>
          Road-only LSTM <strong>{forecastSummary.roadOnly.toFixed(3)} m/s MAE</strong> →{' '}
          <strong>≈{forecastSummary.spatialReduction}%</strong> spatial gain with neighboring roads
        </p>
        <p>
          <strong>{integer.format(forecastSummary.windows)}</strong> held-out windows ·{' '}
          <strong>{forecastSummary.availability}%</strong> prediction availability
        </p>
      </div>
    </div>
  );
}

export function IMUComparison() {
  const reduced = Boolean(useReducedMotion());
  return (
    <div className="results-grid">
      <table className="comparison comparison--tradeoff">
        <caption>IMU detector benchmark · V1 vs. V2 trade-off (retrospective benchmark)</caption>
        <thead>
          <tr>
            <th scope="col">Measure</th>
            <th scope="col">V1</th>
            <th scope="col">V2</th>
            <th className="imu-scale" scope="col">
              0–100%
            </th>
          </tr>
        </thead>
        <tbody>
          {imuResults.map(({ measure, v1, v2, unit }, idx) => (
            <tr key={measure}>
              <th scope="row">{measure}</th>
              <td>
                {v1.toFixed(unit ? 2 : 0)}
                {unit}
              </td>
              <td className={measure === 'Crash recall' || !unit ? 'accepted' : 'warning'}>
                {v2.toFixed(unit ? 2 : 0)}
                {unit}
              </td>
              <td className="imu-scale" aria-hidden="true">
                {unit && (
                  <span className="imu-comparison-track">
                    <motion.i
                      className="imu-comparison-connector"
                      style={{ left: Math.min(v1, v2) + '%', width: Math.abs(v2 - v1) + '%', originX: v2 >= v1 ? 0 : 1 }}
                      initial={reduced ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={reduced ? { duration: 0 } : { ...cinemaMove, delay: idx * 0.09 }}
                    />
                    <i className="imu-point-v1" style={{ left: v1 + '%' }} />
                    <motion.i
                      className={measure === 'Crash recall' ? 'imu-point-v2 accepted' : 'imu-point-v2 warning'}
                      style={{ left: v2 + '%' }}
                      initial={reduced ? false : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={reduced ? { duration: 0 } : { ...cinemaMove, delay: idx * 0.09 + 0.12 }}
                    />
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="result-details">
        <MetricCard value={'+' + imuSummary.additional} label="additional crash clips detected by V2" />
        <p>
          <strong>{integer.format(imuSummary.detected)}</strong> of <strong>{integer.format(imuSummary.crashes)}</strong> crash
          clips detected across <strong>{integer.format(imuSummary.clips)}</strong> benchmark clips
        </p>
        <p>Higher recall comes with higher normal activation and lower precision. Independent & physical validation remain pending.</p>
      </div>
    </div>
  );
}
