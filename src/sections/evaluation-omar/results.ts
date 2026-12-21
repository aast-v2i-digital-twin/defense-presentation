export const forecastResults = [
  { model: 'Persistence', mae: 4.318 },
  { model: 'Spatial Ridge', mae: 3.599 },
  { model: 'Spatial XGBoost', mae: 3.378 },
  { model: 'Spatial Random Forest', mae: 3.372 },
  { model: 'Spatial LSTM', mae: 3.268 },
];
export const forecastSummary = {
  rmse: 4.289, baselineReduction: 24.3, roadOnly: 3.381, spatialReduction: 3.34,
  windows: 76399, availability: 97.58,
};

export const imuResults = [
  { measure: 'Crash recall', v1: 89.81, v2: 95.52, unit: '%' },
  { measure: 'Precision', v1: 78.70, v2: 71.88, unit: '%' },
  { measure: 'Normal activation', v1: 5.42, v2: 8.21, unit: '%' },
  { measure: 'Near-miss activation', v1: 3.88, v2: 6.52, unit: '%' },
  { measure: 'Missed crash clips', v1: 430, v2: 189, unit: '' },
];
export const imuSummary = { clips: 24174, crashes: 4221, detected: 4032, additional: 241 };
