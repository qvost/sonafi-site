import { useContext, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'runeicons-react/icons/RotateCcw';
import { PlayFill } from 'runeicons-react/icons/PlayFill';
import { PauseFill } from 'runeicons-react/icons/PauseFill';
import { Plus } from 'runeicons-react/icons/Plus';
import { Minus } from 'runeicons-react/icons/Minus';
import { Box } from 'runeicons-react/icons/Box';
import { Motion } from './MotionProvider';
import { imagePath } from '../../sanofi-content';
import type { Specimen } from './specimens';
import type { mount } from './renderer';
export const names = { cell: 'Immune cell', dna: 'DNA double helix', antibody: 'Antibody' };
export function Model({
  kind,
  cover = false,
  gallery = false,
  active = true,
}: {
  kind: Specimen;
  cover?: boolean;
  gallery?: boolean;
  active?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<ReturnType<typeof mount>>(undefined);
  const [ready, show] = useState(false);
  const motion = useContext(Motion);
  if (!motion) throw Error('Model must be used within MotionProvider');
  const { playing, obscured, onExplore, toggle } = motion;
  const running = playing && active && (!obscured || gallery);
  useEffect(() => {
    const node = canvas.current;
    if (!node || !window.IntersectionObserver || !window.ResizeObserver) return;
    let disposed = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const texture = kind === 'cell' ? new Image() : undefined;
        if (texture) texture.src = imagePath('ruffles.webp');
        Promise.all([import('./renderer'), texture?.decode()])
          .then(([{ mount }]) => {
            if (!disposed) control.current = mount(node, kind, show, texture);
          })
          .catch(() => {
            if (!disposed) show(false);
          });
      },
      { rootMargin: '120px' },
    );
    observer.observe(node);
    return () => {
      disposed = true;
      observer.disconnect();
      control.current?.dispose();
    };
  }, [kind]);
  useEffect(() => {
    control.current?.play(running);
  }, [ready, running]);
  return (
    <figure
      className={'model ' + (cover ? 'main-model' : gallery ? 'gallery-model' : 'study-model')}
      data-ready={ready}
    >
      <div className="sphere">
        <img
          loading={cover ? 'eager' : 'lazy'}
          alt={names[kind] + ' illustration'}
          src={imagePath(kind + '.webp')}
          hidden={ready}
        />
        <canvas
          ref={canvas}
          aria-label={names[kind] + '. Use arrow keys to turn, plus and minus to zoom, Home to reset.'}
          tabIndex={ready && active ? 0 : -1}
        />
      </div>
      <figcaption className="model-tools">
        {!cover && !gallery && (
          <span>
            <strong>{names[kind]}</strong>
            {ready && 'Drag to rotate'}
          </span>
        )}
        {cover && ready && <span>Drag to rotate</span>}
        {!gallery && (
          <button className="open-gallery" aria-haspopup="dialog" onClick={() => onExplore(kind)}>
            <Box size={20} />
            3D gallery
          </button>
        )}
        {ready && !cover && (
          <>
            <button aria-label="Zoom out" onClick={() => control.current?.command('-')}>
              <Minus size={18} />
            </button>
            <button aria-label="Zoom in" onClick={() => control.current?.command('+')}>
              <Plus size={18} />
            </button>
            <button aria-label="Reset view" onClick={() => control.current?.command('Home')}>
              <RotateCcw size={19} />
            </button>
          </>
        )}
        {ready && (
          <button aria-label={playing ? 'Pause rotation' : 'Start rotation'} onClick={toggle}>
            {playing ? <PauseFill size={17} /> : <PlayFill size={17} />}
          </button>
        )}
        {gallery && <span>{ready ? 'Drag to rotate' : 'Still illustration'}</span>}
      </figcaption>
    </figure>
  );
}
