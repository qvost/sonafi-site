import { officialSite, sources } from '../sanofi-content';

const focusAreas = [
  { name: 'Immunology', text: 'Research into immune pathways linked to inflammatory and respiratory diseases.', href: sources.immunology, glyph: 'immunity' },
  { name: 'Rare diseases', text: 'Research into conditions that affect small populations and have few treatment options.', href: `${officialSite}/en/our-science/therapeutic-areas/rare-diseases`, glyph: 'rare' },
  { name: 'Vaccines', text: 'Research and immunization to help prevent infectious diseases.', href: `${officialSite}/en/our-science/therapeutic-areas/vaccines`, glyph: 'vaccine' },
];

function FocusGlyph({ kind }: { kind: string }) {
  return <svg className="focus-glyph" viewBox="0 0 120 100" fill="none" aria-hidden="true">
    {kind === 'immunity' ? <><circle cx="60" cy="50" r="30" /><circle cx="60" cy="50" r="18" /><path d="M60 12v12m0 52v12M22 50h12m52 0h12M33 23l9 9m36 36 9 9M33 77l9-9m36-36 9-9" /><path d="M51 48c-12-14 18-20 17-3S44 66 51 48Z" /></> : kind === 'rare' ? <><path d="M39 13c0 31 42 43 42 74M81 13c0 31-42 43-42 74M40 20h40M45 32h30M54 44h12M54 56h12M45 68h30M40 80h40" /></> : <path d="M60 15v24m0 0L39 24m21 15 21-15M60 39v24m0 0L39 48m21 15 21-15M60 63v22" />}
  </svg>;
}

export function ScienceMetrics() {
  return <section className="science-intro section-shell" id="science" aria-labelledby="science-title">
    <div className="section-heading"><div><p className="section-label">Our focus</p><h2 id="science-title">Sanofi's research priorities</h2></div><p>Sanofi's October 2026 results name immunology, rare diseases and vaccines as its three main areas of focus.</p></div>
    <div className="focus-grid">{focusAreas.map(area => <a className="focus-area" key={area.name} href={area.href} target="_blank" rel="noreferrer"><FocusGlyph kind={area.glyph} /><div><h3>{area.name}</h3><p>{area.text}</p></div></a>)}</div>
    <div className="research-overview"><div><p className="section-label">Pipeline at 30 October 2026</p><a className="text-link" href={sources.pipeline} target="_blank" rel="noreferrer">View the complete pipeline</a></div><dl className="metrics-strip">{[{value:'61',label:'Clinical-stage projects'},{value:'20',label:'Projects in phase 3'},{value:'4',label:'Projects in registration'}].map(metric => <div className="metric" key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}</dl></div>
    <p className="data-note">Pipeline snapshot accompanying the 30 October 2026 results. <a href={sources.strategy} target="_blank" rel="noreferrer">Read the source</a>.</p>
  </section>;
}
