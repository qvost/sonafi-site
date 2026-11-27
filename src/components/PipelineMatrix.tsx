import { useState } from 'react';
import { Search } from 'lucide-react';
import { pipelineMedicines, therapyAreas, statusLabel, sources, researchDate, type PipelineMedicine, type TherapyArea } from '../sanofi-content';

export function PipelineMatrix({ onMedicine }: { onMedicine: (medicine: PipelineMedicine) => void }) {
  const [area, setArea] = useState<TherapyArea | 'All'>('All');
  const [stage, setStage] = useState('All stages');
  const filtered = pipelineMedicines.filter(m => (area === 'All' || m.area === area) && (stage === 'All stages' || (stage === 'Approved' ? m.status.kind === 'approved' : m.status.kind === 'investigational')));
  return <section className="pipeline-section" id="pipeline" aria-labelledby="pipeline-title"><div className="section-shell">
    <div className="section-heading"><div><p className="section-label">Medicines and research</p><h2 id="pipeline-title">Selected medicines and programs</h2></div><p>Browse five selected records. Open one to read its mechanism, study and source.</p></div>
    <div className="pipeline-toolbar"><div className="filter-tabs" role="group" aria-label="Filter by therapeutic area">{(['All', ...therapyAreas] satisfies (TherapyArea | 'All')[]).map(item => <button type="button" key={item} className={area === item ? 'selected' : ''} onClick={() => setArea(item)} aria-pressed={area === item}>{item === 'All' ? 'All areas' : item}</button>)}</div><label className="phase-filter"><span className="sr-only">Filter by development stage</span><select value={stage} onChange={event => setStage(event.target.value)}><option>All stages</option><option>Approved</option><option>Phase 3</option></select></label></div>
    <p className="pipeline-result-line" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'record' : 'records'} in this selection</p>
    <div className="pipeline-grid">{filtered.map(medicine => <button type="button" key={medicine.name} className="pipeline-card" onClick={() => onMedicine(medicine)} aria-haspopup="dialog">
      <span className="medicine-name"><strong>{medicine.name}</strong><span>{medicine.generic}</span></span><span className="medicine-focus"><span>{medicine.area}</span><span>{medicine.condition}</span></span><span className={`phase-badge ${medicine.status.kind === 'approved' ? 'approved' : ''}`}>{statusLabel(medicine)}</span>
    </button>)}</div>
    {filtered.length === 0 && <div className="empty-pipeline"><Search size={24} /><h3>No records match both filters.</h3><p>This page contains five selected programs.</p><button className="text-link" onClick={() => { setArea('All'); setStage('All stages'); }}>Clear filters</button></div>}
    <div className="pipeline-footer"><p>Reviewed {researchDate}. Approval is specific to the stated region.</p><a className="text-link" href={sources.pipeline} target="_blank" rel="noreferrer">See the complete R&D pipeline</a></div>
  </div></section>;
}
