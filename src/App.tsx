import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ScienceMetrics } from './components/ScienceMetrics';
import { PipelineMatrix } from './components/PipelineMatrix';
import { BrandJourney } from './components/BrandJourney';
import { StoriesGrid } from './components/StoriesGrid';
import { MetricsBento } from './components/MetricsBento';
import { PressRoom } from './components/PressRoom';
import { Partnership } from './components/Partnership';
import { Footer } from './components/Footer';
import { ClinicalDialog } from './components/ClinicalDialog';
import { dialogTitle, type ActiveDialog } from './dialog-state';
import type { PipelineMedicine } from './sanofi-content';

const DialogContent = lazy(() => import('./components/DialogContent'));

export default function SanofiApp() {
  const [dialog, setDialog] = useState<ActiveDialog | null>(null);
  const [light, setLight] = useState(true);
  const closeDialog = useCallback(() => setDialog(null), []);

  useEffect(() => {
    try { setLight(localStorage.getItem('sanofi-theme') !== 'dark'); } catch { /* Use the default light theme. */ }
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = light ? 'light' : 'dark'; }, [light]);
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setDialog(current => current?.kind === 'search' ? null : { kind: 'search' });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function toggleTheme() {
    const next = !light;
    setLight(next);
    try { localStorage.setItem('sanofi-theme', next ? 'light' : 'dark'); } catch { /* Theme still works for this visit. */ }
  }
  const openMedicine = (medicine: PipelineMedicine) => setDialog({ kind: 'medicine', medicine });

  return <>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <Navbar onSearch={() => setDialog({ kind: 'search' })} light={light} onTheme={toggleTheme} />
    <main id="main-content">
      <Hero />
      <ScienceMetrics />
      <BrandJourney />
      <PipelineMatrix onMedicine={openMedicine} />
      <StoriesGrid onStory={story => setDialog({ kind: 'story', story })} />
      <Partnership onFilm={() => setDialog({ kind: 'film' })} />
      <MetricsBento />
      <PressRoom />
    </main>
    <Footer onCountries={() => setDialog({ kind: 'countries' })} onAbout={() => setDialog({ kind: 'about' })} />
    {dialog && <ClinicalDialog title={dialogTitle(dialog)} onClose={closeDialog} wide={dialog.kind === 'film'}>
      <Suspense fallback={<p className="dialog-loading" role="status">Opening...</p>}><DialogContent dialog={dialog} onMedicine={openMedicine} /></Suspense>
    </ClinicalDialog>}
  </>;
}
