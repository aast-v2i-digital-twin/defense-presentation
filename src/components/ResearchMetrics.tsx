const camera = [
  ['Accuracy','75.5%'], ['Precision','82.5%'], ['Recall','21.3%'],
  ['F1','33.9%'], ['False alarms','1.9%'], ['AUC','0.782'],
];
export function ResearchMetrics() {
  return <dl className="research-metrics">{camera.map(([name, value]) =>
    <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
