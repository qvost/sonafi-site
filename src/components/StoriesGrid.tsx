import { imagePath, patientStories, type PatientStory } from '../sanofi-content';

export function StoriesGrid({ onStory }: { onStory: (story: PatientStory) => void }) {
  return <section className="stories-section section-shell" id="stories" aria-labelledby="stories-title">
    <div className="section-heading"><div><p className="section-label">People and stories</p><h2 id="stories-title">Personal stories from Sanofi</h2></div><p>Read published stories from people living with illness and a Sanofi researcher in China.</p></div>
    <div className="stories-grid">{patientStories.map((story,index) => <button type="button" className={`story-card story-${index}`} key={story.name} onClick={() => onStory(story)} aria-haspopup="dialog">
      <div className="story-image"><img src={imagePath(story.image)} alt="" loading="lazy" decoding="async" width="1920" height="1080" /><span className="story-country">{story.country}</span></div>
      <div className="story-content"><div><h3>{story.name}</h3><p>{story.condition}</p></div></div>
    </button>)}</div>
    <p className="data-note">Personal experiences published by Sanofi. Individuals were compensated. Experiences vary.</p>
  </section>;
}
