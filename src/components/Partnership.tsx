import { Play } from 'lucide-react';
import { imagePath, partnershipUrl } from '../sanofi-content';

export function Partnership({ onFilm }: { onFilm: () => void }) {
  return <section className="partnership section-shell" aria-labelledby="partnership-title"><div className="partnership-photo"><img src={imagePath('sanofi-white-jersey-tour-de-france_20261002084139.jpg')} alt="Sanofi and the Tour de France white jersey partnership" loading="lazy" decoding="async" width="1920" height="1080" /><button type="button" onClick={onFilm} aria-haspopup="dialog"><Play size={21} fill="currentColor" /><span>Watch the film <small>15 seconds</small></span></button></div><div className="partnership-copy"><p className="section-label">Sanofi and the Tour de France</p><h2 id="partnership-title">Sanofi joins both Tours in 2027.</h2><p>Sanofi will sponsor the white jersey in the Tour de France and Tour de France Femmes avec Zwift.</p><a className="text-link" href={partnershipUrl} target="_blank" rel="noreferrer">About the partnership</a></div></section>;
}
