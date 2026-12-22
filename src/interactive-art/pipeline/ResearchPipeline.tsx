import { useContext, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'runeicons-react/icons/ArrowRight';
import { Plus } from 'runeicons-react/icons/Plus';
import { Minus } from 'runeicons-react/icons/Minus';
import { Motion } from '../specimens/MotionProvider';
import { sources } from '../../sanofi-content';
import { phases, projects } from './phases';
import type { createOrbit } from './orbit';
import './research.css';

export function ResearchPipeline() {
  const [selected, select] = useState(-1);
  const [ready, show] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const orbit = useRef<ReturnType<typeof createOrbit>>(undefined);
  const motion = useContext(Motion);
  const running = !!motion?.playing && !motion.obscured;
  const active = phases[selected];

  function toggle(index: number) {
    select((previous) => (previous === index ? -1 : index));
  }

  useEffect(() => {
    const node = canvas.current;
    if (!node || !window.IntersectionObserver || !window.ResizeObserver) return;
    let disposed = false;
    let loading = false;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      orbit.current?.setVisible(visible);
      if (!visible || loading) return;
      loading = true;
      import('./orbit')
        .then(({ createOrbit }) => {
          if (disposed) return;
          orbit.current = createOrbit(node, toggle, show);
          orbit.current.setVisible(visible);
        })
        .catch(() => {
          if (!disposed) show(false);
        });
    });
    observer.observe(node);
    return () => {
      disposed = true;
      observer.disconnect();
      orbit.current?.dispose();
      orbit.current = undefined;
    };
  }, []);

  useEffect(() => {
    orbit.current?.update(selected, running);
  }, [selected, running, ready]);

  return (
    <section className="research-ring wrap" aria-labelledby="research-heading">
      <h2 id="research-heading">Research pipeline</h2>
      <div className="research-plot" aria-hidden="true">
        <canvas ref={canvas} data-ready={ready} />
        {!ready && (
          <div className="research-static">
            {projects.map(({ phase }, i) => (
              <i
                key={i}
                style={{
                  color: phases[phase].color,
                  opacity: active && phase !== selected ? 0.25 : 1,
                  transform: 'rotate(' + (i * 360) / projects.length + 'deg) translateY(-10.6em)',
                }}
              />
            ))}
          </div>
        )}
        <div className="research-count">
          <span>{active?.count ?? projects.length}</span>
          {active?.name ?? 'Projects'}
        </div>
      </div>
      <div className="research-stages">
        <p role="status" aria-atomic="true">
          <span className="sr-only">
            {active ? active.name + ', ' + active.count : projects.length} projects.{' '}
          </span>
          {active?.detail ??
            'Each sphere represents one clinical project. Sanofi counts new uses for the same medicine as separate projects.'}
        </p>
        <div role="group" aria-label="Highlight projects by stage">
          {phases.map(({ name, color, count }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={selected === i}
              onClick={() => toggle(i)}
              onPointerEnter={() => orbit.current?.preview(i)}
              onPointerLeave={() => orbit.current?.preview(-1)}
              onFocus={() => orbit.current?.preview(i)}
              onBlur={() => orbit.current?.preview(-1)}
            >
              <i style={{ color }} aria-hidden="true" />
              {name}
              <span>
                {count}
                <span className="sr-only"> projects</span>
              </span>
              {i === selected ? (
                <Minus size={21} aria-hidden="true" />
              ) : (
                <Plus size={21} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
        <a className="text-link" href={sources.pipeline}>
          Pipeline as of 30 October 2026 <ArrowRight size={19} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
