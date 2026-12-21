import { useState } from 'react';

const observers = [{ name: 'Vehicle A', x: 113, y: 101, cone: '113,101 326,83 300,179' }, { name: 'Vehicle B', x: 112, y: 222, cone: '112,222 299,136 319,240' }, { name: 'Vehicle C', x: 535, y: 163, cone: '535,163 334,104 333,212' }];
const options = ['Yes', 'No', 'Exclude'] as const;
type Vote = (typeof options)[number];

export function VoteExhibit({ step }: { step: number }) {
  const [votes, setVotes] = useState<Vote[]>(['Yes','Yes','No']);
  const yes = votes.filter(vote => vote === 'Yes').length;
  const no = votes.filter(vote => vote === 'No').length;
  const decision = yes + no < 3 ? 'Unresolved' : yes > no ? 'Confirmed' : 'Not confirmed';
  return <div className="exhibit-split">
    <svg className="vote-road" viewBox="0 0 630 315" role="img" aria-label="Three viewpoints and the roadside unit on an illustrative road">
      <rect width="630" height="315" fill="#102441"/>
      <path d="M0 75h630M0 254h630" stroke="#5a7596" strokeWidth="12"/>
      <path d="M0 164h630" stroke="#9fb0cc" strokeDasharray="16 13"/>
      <rect x="286" y="117" width="42" height="65" rx="4" fill="#d4af5a" stroke="#071022" strokeWidth="4"/>
      {observers.map(({ name, x, y, cone }, index) => <g key={name}>
        {step > 0 && <polygon points={cone} fill={votes[index] === 'Exclude' ? '#74869f' : '#5ce1ff'} opacity=".2" />}
        {step > 1 && votes[index] !== 'Exclude' && <path d={`M${x} ${y}L495 38`} stroke="#5ce1ff" opacity=".65" strokeDasharray="5 7"/>}
        <rect x={x-17} y={y-8} width="34" height="16" rx="4" fill={votes[index] === 'Exclude' ? '#74869f' : '#5ce1ff'}/>
        <text x={x} y={y+28} textAnchor="middle" fill="#F6EFDC" fontSize="15">{name}</text>
      </g>)}
      <circle cx="495" cy="38" r="9" fill="#F3D98B"/><text x="513" y="44" fill="#F3D98B" fontSize="17">RSU</text>
    </svg>
    <div className="exhibit-aside">
      <h2>{step < 3 ? 'Same incident, different viewpoints' : decision}</h2>
      {step < 3 ? <p>Watch the roadside unit collect reports as views of the same incident are revealed.</p> : <>
        <div className="vote-inputs">{observers.map(({name},i) => <label key={name}>{name}
          <select value={votes[i]} onChange={e => setVotes(votes.map((v,j) => j === i ? e.target.value as Vote : v))}>
            {options.map(o => <option key={o}>{o}</option>)}
          </select>
        </label>)}</div>
        <p aria-live="polite">{yes} yes · {no} no. This illustration uses a three-report minimum.</p>
      </>}
    </div>
  </div>;
}
