const camera = [
  ['Accuracy','75.5%'], ['Precision','82.5%'], ['Recall','21.3%'],
  ['F1','33.9%'], ['False alarms','1.9%'], ['AUC','0.782'],
];
const conclusion = [
  ['Camera precision','82.5%'], ['IMU trigger recall','95.52%'], ['Lower forecasting MAE','24.3%'],
];
export function ResearchMetrics({ closing = false }: { closing?: boolean }) {
  return <dl className="research-metrics">{(closing ? conclusion : camera).map(([name, value]) =>
    <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
