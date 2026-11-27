import { imagePath, sources } from '../sanofi-content';

export function BrandJourney() {
  return <section className="research-feature section-shell" aria-labelledby="research-title">
    <div className="research-photo"><img src={imagePath('matt-truppo-ai-in-rd_20261104124542.jpg')} alt="A Sanofi researcher working with laboratory equipment" loading="lazy" decoding="async" width="1920" height="1080" /><span>Research at Sanofi</span></div>
    <div className="research-copy"><p className="section-label">People, data and discovery</p><h2 id="research-title">More ways to search<br />for new medicines.</h2><p>Sanofi uses AI to support drug discovery and development. Scientists combine computational tools with laboratory research and clinical evidence.</p><p>The plai app was developed with Aily Labs. A separate collaboration with Formation Bio and OpenAI explores AI applications in drug development.</p><a className="text-link" href={sources.ai} target="_blank" rel="noreferrer">AI in research and development</a></div>
  </section>;
}
