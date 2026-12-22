import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { imagePath, patientStories, sources, type PatientStory } from '../sanofi-content';
import '../editorial.css';

const wei = patientStories.find(story => story.name === 'Wei');

export function BrandJourney({ onStory }: { onStory?: (story: PatientStory) => void }) {
  return <section id="ai" className="wrap lab-feature" aria-labelledby="research-title">
    <div className="lab-photo">
      <img src={imagePath('rd-belgium-elke-blansaer-chakib-borsali-sanofi_20260805081213.jpg')}
        alt="Two researchers working together at a Sanofi lab in Belgium" loading="lazy" decoding="async" width="1920" height="1080" />
      {wei && onStory && <button type="button" className="lab-story" aria-haspopup="dialog" onClick={() => onStory(wei)}>
        <img src={imagePath('wei-second.webp')} alt="" width="70" height="58" loading="lazy" />
        Read Wei's story <ArrowRight size={22} />
      </button>}
    </div>
    <div className="lab-copy">
      <h2 id="research-title">AI in drug discovery</h2>
      <p>Sanofi researchers use artificial intelligence to design potential medicines and decide which molecules to study in the lab.</p>
      <p>In China, principal scientist Wei Jiang helped build an automated lab that can run thousands of experiments a day.</p>
      <a className="text-link" href={sources.ai} target="_blank" rel="noreferrer">How Sanofi uses AI <ArrowRight size={20} /></a>
    </div>
  </section>;
}
