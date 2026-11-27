import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { mountImmuneCell } from '../interactive-art/scenes/immune-cell';

type Controller = ReturnType<typeof mountImmuneCell>;

export function ImmuneCellArt() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controller = useRef<Controller | null>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    let cancelled = false;
    const element = canvas.current;
    if (!element) return () => query.removeEventListener('change', update);
    const observer = new IntersectionObserver(async entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      try {
        const { mountImmuneCell } = await import('../interactive-art/scenes/immune-cell');
        if (cancelled) return;
        controller.current = mountImmuneCell(element, {
          initialTime: 8,
          onFrame: state => {
            element.dataset.running = String(state.running);
            element.dataset.age = state.elapsed.toFixed(2);
          },
        });
        setReady(true);
      } catch {
        // The illustration underneath remains visible when Canvas cannot start.
      }
    });
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      query.removeEventListener('change', update);
      controller.current?.destroy();
      controller.current = null;
    };
  }, []);

  function togglePause() {
    if (paused) controller.current?.resume();
    else controller.current?.pause();
    setPaused(!paused);
  }

  return <figure className="immune-art" aria-labelledby="cell-caption">
    <div className="art-heading"><span>Inside immunoscience</span><span className="art-scale">An artist's view</span></div>
    <div className="art-stage" data-ready={ready}>
      <img className="art-fallback" src="/immune-cell-still.webp" alt="A violet immune cell with a folded nucleus and branching receptors attached to its membrane" width="800" height="680" fetchPriority="high" />
      <canvas ref={canvas} className="cell-canvas" width="800" height="680" aria-label="Interactive immune cell. Drag a receptor, or focus a receptor and press Enter to bend it." />
      <div className="art-annotation"><span /><p>Cell-surface receptor</p></div>
    </div>
    <figcaption id="cell-caption"><span>{reduced ? 'A still view of cell signaling.' : paused ? 'Illustration paused.' : 'Drag a receptor. See how it responds.'}</span><div className="art-controls">
      <button type="button" disabled={!ready} aria-label={reduced ? 'Show mature cell' : 'Regrow the cell illustration'} onClick={() => controller.current?.seek(reduced ? 8 : 0)}><RotateCcw size={15} /></button>
      <button type="button" disabled={!ready || reduced} aria-label={paused ? 'Play cell illustration' : 'Pause cell illustration'} aria-pressed={paused} onClick={togglePause}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>
    </div></figcaption>
    <p className="art-disclaimer">An illustration of cell signaling, not a biological simulation.</p>
  </figure>;
}
