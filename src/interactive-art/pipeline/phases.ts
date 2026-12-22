export const phases = [
  {
    name: 'Phase 1',
    count: 13,
    color: '#9145ea',
    detail: 'Researchers study safety and how the body responds to different doses.',
  },
  {
    name: 'Phase 2',
    count: 24,
    color: '#5268f6',
    detail: 'Researchers look for early signs of benefit and study which dose to test in larger trials.',
  },
  {
    name: 'Phase 3',
    count: 20,
    color: '#d64499',
    detail: 'Larger trials test how well a medicine or vaccine works and track side effects.',
  },
  {
    name: 'Registration',
    count: 4,
    color: '#13b4b1',
    detail:
      'Health authorities review the evidence to decide whether to approve a medicine or vaccine for a specific use.',
  },
];

export const projects = phases.flatMap(({ count }, phase) =>
  Array.from({ length: count }, (_, index) => ({ phase, index })),
);
