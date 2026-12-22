import { useState } from 'react';
import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { officialSite, companyNews } from '../sanofi-content';

const categories = ['All news', 'Science', 'Company', 'Investors'];

export function PressRoom() {
  const [filter, setFilter] = useState('All news');
  const releases = companyNews.filter(item => filter === 'All news' || item.category === filter);

  return <section id="news" className="wrap press-section" aria-labelledby="news-title">
    <div className="press-header">
      <h2 id="news-title">Sanofi news</h2>
      <div className="news-filters" role="group" aria-label="Filter news">
        {categories.map(item => <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
      </div>
    </div>
    <div className="news-list" aria-live="polite">
      {releases.map(item => <a className="news-row" key={item.url} href={officialSite + item.url} target="_blank" rel="noreferrer">
        <div className="news-meta"><time dateTime={item.isoDate}>{item.date}</time><span>{item.category}</span></div>
        <div><h3>{item.title}</h3><p>{item.text}</p></div>
        <ArrowRight size={26} />
      </a>)}
    </div>
    <div className="press-links" id="investors">
      <a className="text-link" href={officialSite + '/en/media-room'} target="_blank" rel="noreferrer">Visit the media room <ArrowRight size={20} /></a>
      <a className="text-link" href={officialSite + '/en/investors'} target="_blank" rel="noreferrer">Investor relations <ArrowRight size={20} /></a>
    </div>
  </section>;
}
