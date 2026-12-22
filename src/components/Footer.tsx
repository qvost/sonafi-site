import { ArrowUp } from 'runeicons-react/icons/ArrowUp';
import { Globe } from 'runeicons-react/icons/Globe';
import { Mail } from 'runeicons-react/icons/Mail';
import { officialSite } from '../sanofi-content';

const groups = [
  { title: 'Discover', links: [
    ['Our company', '/en/our-company'],
    ['Our science', '/en/our-science'],
    ['Our pipeline', '/en/our-science/our-pipeline'],
    ['Careers', 'https://jobs.sanofi.com'],
  ] },
  { title: 'Resources', links: [
    ['Patients', '/en/patients'],
    ['Medicine safety', '/en/patients/taking-medicines-safely'],
    ['Researchers and partners', '/en/partnering'],
    ['Investors', '/en/investors'],
  ] },
  { title: 'Get in touch', links: [
    ['Media room', '/en/media-room'],
    ['Contact Sanofi', '/en/contact-us'],
    ['Report a side effect', '/en/contact-us#3965348e-253b-4a97-9027-42348c8d6a02'],
  ] },
];

export function Footer({ onCountries, onAbout }: { onCountries: () => void; onAbout: () => void }) {
  return <footer className="site-footer">
    <div className="wrap">
      <div className="footer-columns">
        <div className="footer-brand">
          <a href="#top"><img src="/sanofi-logo.svg" alt="Sanofi" width="162" height="45" /></a>
          <button type="button" onClick={onCountries} aria-haspopup="dialog"><Globe size={20} /> Global / English</button>
        </div>
        {groups.map(group => <nav aria-label={group.title} className="footer-group" key={group.title}>
          <h2>{group.title}</h2>
          {group.links.map(([label, url]) => <a key={label} href={url.startsWith('https') ? url : officialSite + url} target="_blank" rel="noreferrer">{label}</a>)}
        </nav>)}
      </div>
      <div className="footer-credit">
        <p>Independent design concept by <a href="https://qvost.vercel.app/" target="_blank" rel="noreferrer">Siddid Pandey</a></p>
        <nav aria-label="Contact the designer">
          <a href="mailto:qvostwon@gmail.com"><Mail size={18} /> Email</a>
          <a href="https://github.com/qvost" target="_blank" rel="noreferrer">GitHub</a>
          <a href="https://www.linkedin.com/in/qvost/" target="_blank" rel="noreferrer">LinkedIn</a>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026. This is not an official Sanofi website.</span>
        <nav aria-label="Site information">
          <a href={officialSite + '/en/global-privacy'} target="_blank" rel="noreferrer">Privacy</a>
          <a href={officialSite + '/en/terms-of-use'} target="_blank" rel="noreferrer">Legal</a>
          <button type="button" onClick={onAbout} aria-haspopup="dialog">About this concept</button>
          <a href="#top">Back to top <ArrowUp size={18} /></a>
        </nav>
      </div>
    </div>
  </footer>;
}
