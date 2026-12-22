import { useRef, useState } from 'react';
import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { ChevronDown } from 'runeicons-react/icons/ChevronDown';
import { Search } from 'runeicons-react/icons/Search';
import { pipelineMedicines, therapyAreas, statusLabel, sources, researchDate, type PipelineMedicine } from '../sanofi-content';
import '../medicine.css';

const areas = ['All areas', ...therapyAreas];
const stages = ['All stages', 'Approved', 'Phase 3'];

export function PipelineMatrix({ onMedicine, onSearch }: {
  onMedicine: (medicine: PipelineMedicine) => void;
  onSearch?: () => void;
}) {
  const [area, setArea] = useState(areas[0]);
  const [stage, setStage] = useState(stages[0]);
  const stageFilter = useRef<HTMLSelectElement>(null);
  const filtered = pipelineMedicines.filter(medicine => {
    const status = medicine.status.kind === 'approved' ? 'Approved' : medicine.status.phase;
    return (area === areas[0] || medicine.area === area) && (stage === stages[0] || status === stage);
  });

  function resetFilters() {
    setArea(areas[0]);
    setStage(stages[0]);
    stageFilter.current?.focus({ preventScroll: true });
  }

  return <section className="pipeline-section" id="pipeline" aria-labelledby="pipeline-title">
    <div className="wrap">
      <div className="pipeline-intro">
        <h2 id="pipeline-title">Selected medicines and programs</h2>
        {onSearch && <button className="text-link" type="button" aria-haspopup="dialog" onClick={onSearch}>
          <Search size={21} aria-hidden="true" /> Search all five programs
        </button>}
      </div>
      <div className="pipeline-toolbar">
        <div className="therapy-tabs" role="group" aria-label="Filter by therapeutic area">
          {areas.map(item => <button type="button" key={item} onClick={() => setArea(item)} aria-pressed={item === area}>{item}</button>)}
        </div>
        <label className="therapy-filter">
          <span className="sr-only">Filter by therapeutic area</span>
          <select value={area} onChange={event => setArea(event.target.value)}>{areas.map(item => <option key={item}>{item}</option>)}</select>
          <ChevronDown size={18} aria-hidden="true" />
        </label>
        <label className="stage-filter">
          <span className="sr-only">Filter by development stage</span>
          <select ref={stageFilter} value={stage} onChange={event => setStage(event.target.value)}>{stages.map(item => <option key={item}>{item}</option>)}</select>
          <ChevronDown size={18} aria-hidden="true" />
        </label>
      </div>
      <p className="sr-only" role="status">{filtered.length} of {pipelineMedicines.length} programs</p>
      <div className="pipeline-grid">
        {filtered.map(medicine => <button type="button" key={medicine.name} className="pipeline-card" onClick={() => onMedicine(medicine)} aria-haspopup="dialog">
          <span className="medicine-name"><strong>{medicine.name}</strong><span>{medicine.generic}</span></span>
          <span className="medicine-focus"><span>{medicine.area}</span><span>{medicine.condition}</span></span>
          <span className="medicine-status">{statusLabel(medicine)}</span>
          <ArrowRight size={24} aria-hidden="true" />
        </button>)}
        {!filtered.length && <div className="empty-pipeline">
          <p>No programs in this selection match both filters.</p>
          <button type="button" className="text-link" onClick={resetFilters}>Clear filters</button>
        </div>}
      </div>
      <div className="pipeline-footer">
        <p>Reviewed {researchDate}. Each approval applies only to the region shown.</p>
        <a className="text-link" href={sources.pipeline} target="_blank" rel="noreferrer">See the full R&amp;D pipeline <ArrowRight size={20} aria-hidden="true" /></a>
      </div>
    </div>
  </section>;
}
