import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { imagePath, patientStories, type PatientStory } from '../sanofi-content';

const portraits = new Map([['Céline', 'celine-second.webp'], ['Xavier', 'xavier-second.webp'], ['Wei', 'wei-second.webp']]);

export function StoriesGrid({ onStory }: { onStory: (story: PatientStory) => void }) {
  return <section id="stories" className="wrap story-index" aria-labelledby="stories-title">
    <h2 id="stories-title">Personal stories</h2>
    <div className="story-portraits">
      {patientStories.map(story => {
        const portrait = portraits.get(story.name);
        return <button type="button" className="story-preview" key={story.url} onClick={() => onStory(story)} aria-haspopup="dialog">
          <span className="story-photo">
            <img src={imagePath(story.image)} alt="" loading="lazy" decoding="async" width="1920" height="1080" />
            {portrait && <img className="story-closeup" src={imagePath(portrait)} alt="" loading="lazy" decoding="async" width="460" height="300" />}
          </span>
          <span className="story-name">{story.name} <ArrowRight size={26} /></span>
          <span className="story-subject">{story.condition}</span>
        </button>;
      })}
    </div>
    <p className="story-disclosure">Sanofi compensated Céline and Xavier for sharing their stories. Personal experiences vary.</p>
  </section>;
}
