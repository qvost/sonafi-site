import { useContext, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { RotateCcw } from 'runeicons-react/icons/RotateCcw';
import { PlayFill } from 'runeicons-react/icons/PlayFill';
import { PauseFill } from 'runeicons-react/icons/PauseFill';
import { Plus } from 'runeicons-react/icons/Plus';
import { Minus } from 'runeicons-react/icons/Minus';
import { Layers2 } from 'runeicons-react/icons/Layers2';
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
  const control = useRef<Awaited<ReturnType<typeof mount>>>(undefined);
  const [ready, show] = useState(false);
  const [inside, cutaway] = useState(true);
  const [spread, separate] = useState(0);
  function reset() {
    separate(0);
    cutaway(true);
    control.current?.command('Home');
  }
  const motion = useContext(Motion);
  if (!motion) throw Error('Model must be used within MotionProvider');
  const { playing, obscured, onExplore, toggle } = motion;
  const study = !gallery && !cover;
  // All topics share one cloud. Selection changes its target without recreating WebGL.
  const initial = useRef(kind);
  const specimen = study ? initial.current : kind;
  const cutawayVisible = !study && kind === 'cell' && inside;
  const running = ready && playing && active && (!obscured || gallery);
  const covered = cover && obscured === 'gallery';
  const playback = covered ? 'covered' : running ? 'playing' : 'paused';
  // Setup can finish after the gallery opens, before the homepage has drawn its first frame.
  const syncPlayback = useEffectEvent(() => control.current?.setPlayback(playback));
  const syncSelection = useEffectEvent(() => control.current?.choose(kind));
  useEffect(() => {
    const node = canvas.current;
    if (!node || !window.IntersectionObserver || !window.ResizeObserver) return;
    const controller = new AbortController();
    const { signal } = controller;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const texture = !study && specimen === 'cell' ? new Image() : undefined;
        if (texture) {
          const compact = node.clientWidth < 540;
          texture.src = imagePath(compact ? 'ruffles-small.webp' : 'ruffles.webp');
        }
        Promise.all([import('./renderer'), texture?.decode()])
          .then(async ([{ mount }]) => {
            if (signal.aborted) return;
            const viewer = await mount(node, specimen, show, signal, texture, study);
            if (signal.aborted) viewer?.dispose();
            else {
              control.current = viewer;
              // A visitor can change topics while the particle positions are being built.
              if (study) syncSelection();
              syncPlayback();
            }
          })
          .catch(() => {
            if (!signal.aborted) show(false);
          });
      },
      { rootMargin: '120px' },
    );
    observer.observe(node);
    return () => {
      controller.abort();
      observer.disconnect();
      control.current?.dispose();
      control.current = undefined;
    };
  }, [specimen, study]);
  useLayoutEffect(() => {
    syncSelection();
  }, [kind]);
  useLayoutEffect(() => {
    syncPlayback();
  }, [playback]);
  useEffect(() => {
    control.current?.separate(spread / 100);
  }, [ready, spread]);
  useEffect(() => {
    control.current?.setInterior(inside);
  }, [ready, inside]);
  return (
    <figure
      className={'model ' + (cover ? 'main-model' : gallery ? 'gallery-model' : 'study-model')}
      data-ready={ready}
      data-inside={inside}
    >
      <div className="sphere">
        <img
          loading={cover ? 'eager' : 'lazy'}
          fetchPriority={cover ? 'high' : 'auto'}
          alt={names[kind] + (cutawayVisible ? ' cutaway illustration' : ' illustration')}
          src={imagePath(cutawayVisible ? 'cutaway.webp' : kind + '.webp')}
          hidden={ready}
        />
        <canvas
          onKeyDownCapture={(event) => {
            if (event.key === 'Home') {
              separate(0);
              cutaway(true);
            }
          }}
          ref={canvas}
          aria-label={
            names[kind] +
            (cutawayVisible ? ' cutaway' : '') +
            '. Use arrow keys to turn, plus and minus to zoom, Home to reset.'
          }
          tabIndex={ready && active ? 0 : -1}
        />
        {ready && !study && kind === 'cell' && (
          <button
            className="cutaway"
            onClick={() => {
              separate(0);
              cutaway(!inside);
            }}
          >
            <Layers2 size={19} />
            {inside ? 'Show surface' : 'See inside'}
          </button>
        )}
      </div>
      <figcaption className="model-tools">
        {ready && gallery && kind === 'cell' && (
          <label className="separate-layers">
            Separate layers
            <input
              type="range"
              aria-valuetext={spread + '% separated'}
              min="0"
              max="100"
              value={spread}
              onChange={(e) => {
                cutaway(true);
                separate(e.currentTarget.valueAsNumber);
              }}
            />
          </label>
        )}
        {study && (
          <span>
            <strong>{ready && kind === 'cell' ? 'Cell signaling' : names[kind]}</strong>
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
        {ready && gallery && (
          <>
            <button aria-label="Zoom out" onClick={() => control.current?.command('-')}>
              <Minus size={18} />
            </button>
            <button aria-label="Zoom in" onClick={() => control.current?.command('+')}>
              <Plus size={18} />
            </button>
            <button aria-label="Reset view" onClick={reset}>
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
