import { useState } from 'react';
import { Model, names } from '../interactive-art/specimens/Model';
import type { Specimen } from '../interactive-art/specimens/specimens';
import { imagePath } from '../sanofi-content';
import '../gallery.css';

const illustrations = [
  {
    kind: 'cell',
    label: 'Cell',
    description:
      'Immune cells exchange chemical signals. These messages help coordinate how the body responds to an infection.',
  },
  {
    kind: 'dna',
    label: 'DNA',
    description:
      'Two strands wind around each other. The order of the bases along each strand carries genetic information.',
  },
  {
    kind: 'antibody',
    label: 'Antibody',
    description:
      'The two tips of this Y-shaped protein can recognize and bind to a specific target, such as part of a virus.',
  },
] as const;

export function ModelGallery({ initial }: { initial: Specimen }) {
  const [kind, select] = useState(initial);
  const selected = illustrations.find((item) => item.kind === kind);
  return (
    <div className="gallery micro">
      <div className="gallery-copy" aria-live="polite" key={kind}>
        <h2>{names[kind]}</h2>
        <p>{selected?.description}</p>
      </div>
      <Model key={'model-' + kind} kind={kind} gallery />
      <div className="gallery-options" role="group" aria-label="Choose a 3D illustration">
        {illustrations.map((item) => (
          <button
            key={item.kind}
            aria-label={names[item.kind]}
            aria-pressed={item.kind === kind}
            onClick={() => select(item.kind)}
          >
            <img src={imagePath(item.kind + '.webp')} width="64" height="64" alt="" />
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
