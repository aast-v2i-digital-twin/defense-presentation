import './future-work.css';

const RESULTS = [
  ['Camera precision', '82.5%', 'of its accident alerts were correct', 'Only 1.9% false alarms, but it still misses many accidents.'],
  ['IMU trigger recall', '95.52%', 'of the crash clips were detected', 'It only starts a camera review. It does not confirm an accident alone.'],
  ['Forecasting error', '24.3%', 'lower than assuming speed stays the same', 'Mean absolute error of the spatial LSTM, on simulated traffic.'],
];

export function Conclusion() {
  return <dl className="conclusion-results">{RESULTS.map(([name, value, meaning, note]) => <div key={name}>
    <dt>{name}</dt><dd className="conclusion-value">{value}</dd><dd>{meaning}</dd><dd className="conclusion-note">{note}</dd>
  </div>)}</dl>;
}
