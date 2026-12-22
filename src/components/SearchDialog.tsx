import { useRef, useState } from 'react';
import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { Search } from 'runeicons-react/icons/Search';
import { X } from 'runeicons-react/icons/X';
import { pipelineMedicines, officialSite, type PipelineMedicine } from '../sanofi-content';

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function SearchDialog({ onMedicine }: { onMedicine: (medicine: PipelineMedicine) => void }) {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  const matches = pipelineMedicines.filter(medicine => {
    if (!query.trim()) return true;
    const fields = [medicine.name, medicine.generic, medicine.condition, medicine.area, medicine.trial, medicine.mechanism].map(normalize);
    return terms.length > 0 && terms.every(term => fields.some(field => field.includes(term)));
  });

  return <>
    <h2>Search selected programs</h2>
    <label className="search-label" htmlFor="medicine-search">Medicine, condition or trial ID</label>
    <div className="search-input">
      <Search size={21} aria-hidden="true" />
      <input id="medicine-search" ref={input} autoFocus autoComplete="off" enterKeyHint="search" placeholder="Try Dupixent" value={query}
        onChange={event => setQuery(event.target.value)}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing || !matches.length) return;
          if (event.key === 'Enter') {
            event.preventDefault();
            onMedicine(matches[0]);
          }
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            results.current?.querySelector('button')?.focus();
          }
        }} />
      {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); input.current?.focus(); }}><X size={18} aria-hidden="true" /></button>}
    </div>
    <div className="search-summary" role="status">{matches.length ? matches.length + ' of ' + pipelineMedicines.length + ' programs' : 'No matches in this selection. Try another name or trial ID.'}</div>
    <div className="search-results" ref={results} onKeyDown={event => {
      if (!(event.target instanceof HTMLButtonElement)) return;
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? event.target.nextElementSibling : event.target.previousElementSibling;
      if (next instanceof HTMLElement) next.focus();
      else if (event.key === 'ArrowUp') input.current?.focus();
    }}>
      {matches.map(medicine => <button key={medicine.name} type="button" onClick={() => onMedicine(medicine)}>
        <span><strong>{medicine.name}</strong><small>{medicine.condition}</small></span><ArrowRight size={20} aria-hidden="true" />
      </button>)}
    </div>
    <a className="text-link" href={officialSite + '/en/clinical-trials'} target="_blank" rel="noreferrer">Search Sanofi's clinical trials <ArrowRight size={19} aria-hidden="true" /></a>
    <p className="data-note">This search does not determine trial eligibility.</p>
  </>;
}
