export function ForecastDiagram({ step }: { step: number }) {
  return <div className="forecast-diagram">
    <svg viewBox="0 0 600 142" role="img" aria-label="Illustrative target road with adjacent roads that supply spatial inputs">
      <path d="M30 70h540" stroke="#5CE1FF" strokeWidth="12" />
      <path d="M144 14v114m144-114v114m144-114v114M30 19h540m-540 104h540" stroke={step > 0 ? '#5CE1FF' : '#32496d'} opacity={step > 0 ? '.58' : '1'} strokeWidth="5" />
      <path d="M230 70h117" stroke="#F3D98B" strokeWidth="14" />
      <text x="370" y="58" fill="#F6EFDC" fontSize="16">Target road</text>
    </svg>
    <div className="forecast-time">
      <span>120 s history</span><span>Now</span><span className={step > 1 ? 'forecast-active' : ''}>Target bin ends +60 s</span>
    </div>
  </div>;
}
