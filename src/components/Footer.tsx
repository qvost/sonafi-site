import { Globe2, Mail } from 'lucide-react';
import { officialSite } from '../sanofi-content';

const groups = [
  { title: 'Discover', links: [['Our company','/en/our-company'],['Our science','/en/our-science'],['Our pipeline','/en/our-science/our-pipeline'],['Careers','https://jobs.sanofi.com']] },
  { title: 'Resources', links: [['Patients','/en/patients'],['Healthcare professionals','/en/patients/taking-medicines-safely'],['Researchers and partners','/en/partnering'],['Investors','/en/investors']] },
  { title: 'Get in touch', links: [['Media room','/en/media-room'],['Contact Sanofi','/en/contact'],['Report a side effect','/en/contact']] },
];

export function Footer({ onCountries, onAbout }: { onCountries: () => void; onAbout: () => void }) {
  return <footer className="site-footer"><div className="section-shell"><div className="footer-columns"><div className="footer-brand"><img src="/sanofi-logo.svg" alt="Sanofi" width="142" height="40" /><button className="country-button" type="button" onClick={onCountries}><Globe2 size={17} />Global / English</button></div>{groups.map(group => <div className="footer-group" key={group.title}><h3>{group.title}</h3>{group.links.map(([label,url]) => <a key={label} href={url.startsWith('https') ? url : officialSite+url} target="_blank" rel="noreferrer">{label}</a>)}</div>)}</div><div className="footer-creator-credit"><p>Independent design concept by <a href="https://qvost.vercel.app/" target="_blank" rel="noreferrer">Siddid Pandey</a></p><nav aria-label="Contact the designer"><a href="mailto:qvostwon@gmail.com"><Mail size={15} />Email</a><a href="https://github.com/qvost" target="_blank" rel="noreferrer">GitHub</a><a href="https://www.linkedin.com/in/qvost/" target="_blank" rel="noreferrer">LinkedIn</a></nav></div><div className="footer-bottom"><span>© 2026. Independent concept. Not an official Sanofi property.</span><div><a href={`${officialSite}/en/privacy-and-data-protection`} target="_blank" rel="noreferrer">Privacy</a><a href={`${officialSite}/en/legal-notice-and-terms-of-use`} target="_blank" rel="noreferrer">Legal</a><button type="button" onClick={onAbout}>About this concept</button><a href="#top">Back to top</a></div></div></div></footer>;
}
