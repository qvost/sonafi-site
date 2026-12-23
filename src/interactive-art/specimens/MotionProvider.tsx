import { createContext, useEffect, useState, type ReactNode } from 'react';
import type { ActiveDialog } from '../../dialog-state';
import type { Specimen } from './specimens';

type GalleryControls = {
  playing: boolean;
  obscured: ActiveDialog['kind'] | undefined;
  onExplore: (kind: Specimen) => void;
  toggle: () => void;
};
export const Motion = createContext<GalleryControls | null>(null);

// Keep a visitor's motion choice when they switch models or open the gallery.
export function MotionProvider({
  obscured,
  onExplore,
  children,
}: Pick<GalleryControls, 'obscured' | 'onExplore'> & { children: ReactNode }) {
  const [playing, play] = useState(false);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => play(!media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return (
    <Motion.Provider value={{ playing, obscured, onExplore, toggle: () => play((current) => !current) }}>
      {children}
    </Motion.Provider>
  );
}
