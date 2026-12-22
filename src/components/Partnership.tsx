import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { Play } from 'runeicons-react/icons/Play';
import { imagePath, partnershipUrl } from '../sanofi-content';

export function Partnership({ onFilm }: { onFilm: () => void }) {
  return <section id="partnership" className="tour-feature" aria-labelledby="partnership-title">
    <img src={imagePath('tour-still.jpg')} alt="A cyclist in the Sanofi white jersey riding past spectators"
      width="1478" height="622" loading="lazy" decoding="async" />
    <div className="wrap">
      <h2 id="partnership-title">Sanofi and the Tour de France</h2>
      <p>In 2027, Sanofi will sponsor the white jersey in the Tour de France and the Tour de France Femmes avec Zwift.</p>
      <div className="tour-actions">
        <button type="button" onClick={onFilm} aria-haspopup="dialog"><Play size={20} /> Watch the film <span>0:15</span></button>
        <a href={partnershipUrl} target="_blank" rel="noreferrer">About the partnership <ArrowRight size={20} /></a>
      </div>
    </div>
  </section>;
}
