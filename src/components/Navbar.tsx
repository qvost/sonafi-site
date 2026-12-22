import { useRef, useEffect, useState } from 'react';
import { Search } from 'runeicons-react/icons/Search';
import { Globe } from 'runeicons-react/icons/Globe';
import { ChevronDown } from 'runeicons-react/icons/ChevronDown';
import { Menu } from 'runeicons-react/icons/Menu';
import { X } from 'runeicons-react/icons/X';
import { Sun } from 'runeicons-react/icons/Sun';
import { Moon } from 'runeicons-react/icons/Moon';
import { officialSite, sources } from '../sanofi-content';

const groups = [
  [
    'Our company',
    ['About Sanofi', officialSite + '/en/our-company'],
    ['Our strategy', officialSite + '/en/our-company/our-strategy'],
    ['Access and climate', '#impact'],
    ['Tour de France', '#partnership'],
  ],
  [
    'Our science',
    ['Research priorities', '#science'],
    ['Medicines and studies', '#pipeline'],
    ['AI in research', '#ai'],
    ['Clinical trials', officialSite + '/en/our-science/clinical-trials-and-results'],
  ],
  [
    'Patients',
    ['Personal stories', '#stories'],
    ['Patient resources', officialSite + '/en/patients'],
    ['Medicine safety', officialSite + '/en/patients/taking-medicines-safely'],
  ],
  [
    'Media',
    ['Company news', '#news'],
    ['Newsroom', officialSite + '/en/media-room'],
    ['Articles', officialSite + '/en/magazine'],
  ],
  [
    'Investors',
    ['Investor relations', officialSite + '/en/investors'],
    ['Strategy update', sources.strategy],
  ],
] as const;

type Props = { onSearch: () => void; onCountries: () => void; onTheme: () => void; light: boolean };
export function Navbar({ onSearch, onCountries, light, onTheme }: Props) {
  const [menu, setMenu] = useState('');
  const [mobile, setMobile] = useState(false);
  const header = useRef<HTMLElement>(null);
  const close = () => {
    setMenu('');
    setMobile(false);
  };
  useEffect(() => {
    function dismiss(e: Event) {
      if (e.target instanceof Node && !header.current?.contains(e.target)) close();
    }
    const wide = matchMedia('(min-width:1141px)');
    wide.addEventListener('change', close);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      wide.removeEventListener('change', close);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);
  useEffect(() => {
    if (mobile)
      header.current
        ?.querySelector<HTMLButtonElement>('.navigation button')
        ?.focus({ preventScroll: true });
  }, [mobile]);
  return (
    <header
      ref={header}
      className="site-header"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (mobile || menu)) {
          header.current
            ?.querySelector<HTMLButtonElement>(mobile ? '.mobile' : '.navigation [aria-expanded=true]')
            ?.focus();
          close();
        }
      }}
    >
      <a href="#top" onClick={close}>
        <img className="logo" width="136" src="/sanofi-logo.svg" alt="Sanofi" />
      </a>
      <nav className="navigation" id="site-links" data-open={mobile} aria-label="Main">
        {groups.map(([name, ...links]) => (
          <div key={name}>
            <button aria-expanded={menu === name} onClick={() => setMenu(menu === name ? '' : name)}>
              {name}
              <ChevronDown size={15} />
            </button>
            {menu === name && (
              <div className="links">
                {links.map(([label, path]) => (
                  <a key={path} href={path} onClick={close}>
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
        <a href="https://jobs.sanofi.com">Careers</a>
        <button
          className="mobile-global"
          onClick={() => {
            header.current?.querySelector<HTMLButtonElement>('.mobile')?.focus();
            close();
            onCountries();
          }}
        >
          <Globe size={20} />
          Global
        </button>
      </nav>
      <div className="tools">
        <button
          className="global"
          onClick={() => {
            close();
            onCountries();
          }}
        >
          <Globe size={21} />
          Global
        </button>
        <button
          aria-label="Search medicines and studies"
          onClick={() => {
            close();
            onSearch();
          }}
        >
          <Search size={25} />
        </button>
        <button
          className="theme-toggle"
          aria-label={light ? 'Switch to dark theme' : 'Switch to light theme'}
          onClick={onTheme}
        >
          {light ? <Moon size={21} /> : <Sun size={21} />}
        </button>
        <button
          className="mobile"
          aria-controls="site-links"
          aria-label={mobile ? 'Close menu' : 'Menu'}
          aria-expanded={mobile}
          onClick={() => {
            setMenu('');
            setMobile(!mobile);
          }}
        >
          {mobile ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
