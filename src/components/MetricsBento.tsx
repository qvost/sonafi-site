import { imagePath, sources } from '../sanofi-content';

export function MetricsBento() {
  return <section id="impact" className="impact-section"><div className="section-shell"><div className="section-heading"><div><p className="section-label">Access and environment</p><h2>Public health goals</h2></div><p>Sanofi's commitments cover access to healthcare and greenhouse gas emissions.</p></div><div className="impact-grid">
    <a className="impact-card access-card" href={sources.access} target="_blank" rel="noreferrer"><span className="section-label">Access to healthcare</span><h3>Medicine<br />access.</h3><p>Sanofi's access programs aim to make medicines and vaccines available to underserved communities.</p><span className="text-link">Read about access programs</span></a>
    <a className="impact-card planet-card" href={sources.environment} target="_blank" rel="noreferrer"><img src={imagePath('net-zero-towards-2045_20250327170211.jpg')} alt="Nature and Sanofi's environmental commitments" loading="lazy" decoding="async" width="1920" height="1080" /><div className="planet-shade" /><span className="section-label">Environmental commitments</span><div><h3>Net zero<br />by 2045.</h3><p>Sanofi's target covers greenhouse gas emissions across its operations and value chain.</p><span className="text-link">Read the climate plan</span></div></a>
  </div></div></section>;
}
