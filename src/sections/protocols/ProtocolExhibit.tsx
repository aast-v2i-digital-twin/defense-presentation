import { useState } from 'react';

const cases = [
  ['Valid report','Accepted','Credential, signature and freshness checks passed.'],
  ['Invalid signature','Rejected','The signature check failed.'],
  ['Expired credential','Rejected','The credential is outside its validity period.'],
  ['Repeated message','Rejected','The receiver already processed the message.'],
];

export function ProtocolExhibit() {
  const [choice, setChoice] = useState(0);
  const [label, outcome, explanation] = cases[choice];
  return <div className="packet-exhibit">
    <div className="packet-envelope">
      <h2>Signed vehicle observation</h2>
      <div><span>Observation</span><span>Credential</span><span>Signature</span></div>
      <p>Vehicle data, pseudonym credential and private-key signature</p>
    </div>
    <div className="exhibit-aside">
      <label>Verification example <select value={choice} onChange={e => setChoice(Number(e.target.value))}>
        {cases.map(([name],i) => <option key={name} value={i}>{name}</option>)}
      </select></label>
      <h2 className={choice ? 'failure' : 'accepted'} aria-live="polite">{outcome}</h2>
      <p>{label}. {explanation}</p>
    </div>
  </div>;
}
