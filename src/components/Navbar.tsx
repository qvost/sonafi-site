import { useEffect, useState } from 'react';
import { Search, Sun, Moon, Menu, X } from 'lucide-react';
const links = [['Our science','science'],['Medicines & research','pipeline'],['People & stories','stories'],['Access and climate','impact'],['News','investors']];

export function Navbar({ onSearch, light, onTheme }: { onSearch: () => void; light: boolean; onTheme: () => void }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenu(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return <header className="site-header"><div className="header-inner"><a href="#top" aria-label="Sanofi home" className="brand-logo"><img src={light ? "/sanofi-logo-dark.svg" : "/sanofi-logo.svg"} alt="Sanofi" width="116" height="34" /></a><nav aria-label="Main navigation" className="desktop-nav">{links.map(([label,id]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav><div className="header-actions"><button type="button" className="icon-button" onClick={onSearch} aria-label="Search medicines and clinical studies"><Search size={20} /></button><button type="button" className="icon-button theme-toggle" onClick={onTheme} aria-label={`Switch to ${light ? 'dark' : 'light'} theme`}>{light ? <Moon size={19} /> : <Sun size={19} />}</button><a className="header-careers" href="https://jobs.sanofi.com" target="_blank" rel="noreferrer">Careers</a><button type="button" className="icon-button mobile-menu-toggle" aria-label="Toggle navigation" aria-expanded={menu} aria-controls="mobile-nav" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button></div></div>{menu && <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile navigation">{links.map(([label,id]) => <a key={id} href={`#${id}`} onClick={() => setMenu(false)}>{label}</a>)}</nav>}</header>;
}
