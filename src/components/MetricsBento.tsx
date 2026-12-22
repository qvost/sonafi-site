import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { imagePath, sources } from '../sanofi-content';

const articles = [
  {
    title: 'Access to diabetes care',
    image: 'ghana-access.jpg',
    alt: 'The health minister of Ghana speaking about the diabetes care program',
    text: 'Sanofi works with governments in Ghana, Nigeria and South Africa to expand diabetes screening and train health workers.',
    label: 'Explore access programs',
    url: sources.access,
  },
  {
    title: 'Net zero by 2045',
    image: 'net-zero-towards-2045_20250327170211.jpg',
    alt: 'Aerial view of a rocky coastline',
    text: 'Sanofi aims to cut greenhouse gas emissions across its operations and supply chain by 90% by 2045, compared with 2019 levels.',
    label: 'Read the climate plan',
    url: sources.environment,
  },
];

export function MetricsBento() {
  return <section id="impact" className="impact-feature" aria-labelledby="impact-title">
    <div className="wrap">
      <h2 id="impact-title">Access and climate</h2>
      <div className="impact-articles">
        {articles.map(article => <a key={article.url} href={article.url} target="_blank" rel="noreferrer">
          <span className="impact-photo"><img src={imagePath(article.image)} alt={article.alt} width="1920" height="1080" loading="lazy" decoding="async" /></span>
          <h3>{article.title}</h3>
          <p>{article.text}</p>
          <span className="text-link">{article.label} <ArrowRight size={20} /></span>
        </a>)}
      </div>
    </div>
  </section>;
}
