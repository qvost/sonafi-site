import { ImmuneCellArt } from './ImmuneCellArt';

export function Hero() {
  return <section id="top" className="hero section-shell" aria-labelledby="hero-title">
    <div className="hero-copy">
      <p className="section-label">Immune system research</p>
      <h1 id="hero-title">Researching the immune system to develop medicines.</h1>
      <p className="hero-description">We study the immune system to develop medicines and vaccines for people living with serious disease.</p>
      <div className="hero-buttons">
        <a className="button button-purple" href="#science">Explore our science</a>
        <a className="text-link" href="#stories">Read personal stories</a>
      </div>
    </div>
    <ImmuneCellArt />
    <div className="hero-footnote"><span>Immunology. Rare diseases. Vaccines.</span><a href="#pipeline">Explore selected medicines</a></div>
  </section>;
}
