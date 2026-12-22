import type { Specimen } from './interactive-art/specimens/specimens';
import type { PipelineMedicine, PatientStory } from './sanofi-content';

export type ActiveDialog =
  | { kind: 'gallery'; model: Specimen }
  | { kind: 'search' }
  | { kind: 'medicine'; medicine: PipelineMedicine }
  | { kind: 'film' }
  | { kind: 'story'; story: PatientStory }
  | { kind: 'countries' }
  | { kind: 'about' };

export function dialogTitle(dialog: ActiveDialog) {
  switch (dialog.kind) {
    case 'gallery': return '3D gallery';
    case 'search': return 'Medicine and study search';
    case 'medicine': return dialog.medicine.name;
    case 'film': return 'Sanofi and the Tour de France';
    case 'story': return `${dialog.story.name}'s story`;
    case 'countries': return 'Countries and regions';
    case 'about': return 'About this concept';
  }
}
