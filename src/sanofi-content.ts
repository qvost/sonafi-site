export const imagePath = (name: string) => `/images/${name}`;
export const officialSite = 'https://www.sanofi.com';
export const researchDate = '28 November 2026';
export const partnershipUrl = `${officialSite}/en/tour-de-france-major-partner-sponsor-white-jersey-sports-healthcare`;
export const sources = {
  strategy: `${officialSite}/en/investors/financial-results-and-events/financial-results/q3-2026-results`,
  pipeline: `${officialSite}/en/our-science/our-pipeline`,
  immunology: `${officialSite}/en/our-science/therapeutic-areas/immunology-research-development`,
  ai: `${officialSite}/en/our-science/digital-artificial-intelligence/artificial-intelligence-rd`,
  environment: `${officialSite}/en/our-company/sustainability/environmental-impact`,
  access: `${officialSite}/en/our-company/sustainability/sustainable-and-equitable-access-to-healthcare`,
};

export type TherapyArea = 'Immunology' | 'Neurology' | 'Rare diseases' | 'RSV prevention';
export type ProgramStatus = { kind: 'approved'; region: 'US' | 'EU' } | { kind: 'investigational'; phase: 'Phase 3' };
export type PipelineMedicine = {
  name: string;
  generic: string;
  area: TherapyArea;
  status: ProgramStatus;
  mechanism: string;
  condition: string;
  trial: string;
  description: string;
  source: string;
};
export function statusLabel(medicine: PipelineMedicine) {
  return medicine.status.kind === 'approved' ? `Approved in the ${medicine.status.region}` : medicine.status.phase;
}

export const pipelineMedicines: PipelineMedicine[] = [
  {
    name: 'Dupixent', generic: 'dupilumab', area: 'Immunology', status: { kind: 'approved', region: 'US' },
    mechanism: 'IL-4 and IL-13 signaling', condition: 'COPD with an eosinophilic phenotype', trial: 'NCT03930732',
    description: 'Developed with Regeneron, dupilumab blocks IL-4 receptor alpha. The US approval includes add-on maintenance treatment for adults with inadequately controlled COPD with an eosinophilic phenotype. BOREAS is one of the studies supporting that indication.',
    source: 'https://www.sanofi.com/en/media-room/press-releases/2024/2024-09-27-13-35-00-2954551',
  },
  {
    name: 'Cenrifki', generic: 'tolebrutinib', area: 'Neurology', status: { kind: 'approved', region: 'EU' },
    mechanism: 'Brain-penetrant BTK inhibition', condition: 'Secondary progressive multiple sclerosis', trial: 'NCT04411641',
    description: 'The European Commission approved Cenrifki on 23 June 2026 for secondary progressive multiple sclerosis without relapses in the last two years. The approval draws on the HERCULES study, with supporting data from GEMINI 1 and 2. This record describes the EU approval.',
    source: 'https://www.sanofi.com/en/media-room/press-releases/2026/2026-06-23-05-00-00-3315699',
  },
  {
    name: 'Duvakitug', generic: 'TEV-48574', area: 'Immunology', status: { kind: 'investigational', phase: 'Phase 3' },
    mechanism: 'TL1A-targeting antibody', condition: "Crohn's disease and ulcerative colitis", trial: 'NCT07184931',
    description: "Sanofi and Teva are studying duvakitug, an antibody that targets TL1A, in phase 3 studies for Crohn's disease and ulcerative colitis. The linked STARSCAPE-1 induction study evaluates adults with moderately to severely active Crohn's disease. Duvakitug is investigational.",
    source: 'https://www.sanofi.com/en/clinical-trials/nct07184931',
  },
  {
    name: 'Beyfortus', generic: 'nirsevimab', area: 'RSV prevention', status: { kind: 'approved', region: 'US' },
    mechanism: 'RSV-targeting monoclonal antibody', condition: 'Prevention of RSV lower respiratory tract disease', trial: 'NCT03979313',
    description: 'Developed with AstraZeneca, nirsevimab is a long-acting antibody. Its US indication includes newborns and infants born during or entering their first RSV season, and certain children up to 24 months who remain vulnerable during their second season. It is not a vaccine.',
    source: 'https://products.sanofi.us/beyfortus/beyfortus.pdf',
  },
  {
    name: 'Altuviiio', generic: 'efanesoctocog alfa', area: 'Rare diseases', status: { kind: 'approved', region: 'US' },
    mechanism: 'Factor VIII replacement', condition: 'Hemophilia A', trial: 'NCT04161495',
    description: 'A factor VIII replacement therapy for adults and children with hemophilia A. US prescribing information includes routine prophylaxis, on-demand treatment and control of bleeding, and perioperative management. XTEND-1 studied once-weekly prophylaxis.',
    source: 'https://products.sanofi.us/altuviiio/altuviiio.pdf',
  },
];
export const therapyAreas: TherapyArea[] = ['Immunology', 'Neurology', 'Rare diseases', 'RSV prevention'];
export const patientStories = [
  { name: 'Céline', country: 'France', condition: 'Para-surfer. Living with multiple sclerosis.', image: 'celine-para-surfer-main_20251028131729.jpg', url: '/en/chasing-miracles/people-stories/celine-story-multiple-sclerosis', text: 'Céline is an artist, captain of the French para-surfing team and a two-time world champion. She lives with secondary progressive multiple sclerosis. In her published story, she talks about the place of sport and medical research in her life.' },
  { name: 'Xavier', country: 'United States', condition: 'Filmmaker. Living with type 1 diabetes.', image: 'xavier-video-thumbnail_20251028131835.jpg', url: '/en/chasing-miracles/people-stories/xavier-story-autoimmune-type-one-diabetes', text: 'Xavier was diagnosed with autoimmune type 1 diabetes at 18. Today he is a filmmaker, writer and advocate in Los Angeles. His story explores fatherhood and the importance of seeing people with diabetes represented on screen.' },
  { name: 'Wei', country: 'China', condition: 'Working in AI at Sanofi.', image: 'wei-artificial-intelligence-main_20251028131631.jpg', url: '/en/chasing-miracles/people-stories/wei-story-artificial-intelligence-sanofi-china', text: 'Wei works in artificial intelligence at Sanofi in China. Her story connects her work in drug development with the goals she pursues outside the lab.' },
];
export type PatientStory = typeof patientStories[number];

export const companyNews = [
  { category: 'Company', date: '24 Nov 2026', isoDate: '2026-11-24', title: 'Sanofi announces an agreement to acquire Insmed', text: 'The proposed transaction would expand its respiratory medicines portfolio. Closing remains subject to approvals.', url: '/en/media-room/press-releases/2026/2026-11-24-06-30-00-3409002' },
  { category: 'Science', date: '19 Nov 2026', isoDate: '2026-11-19', title: 'VaxRabeo receives EU approval', text: 'A new rabies vaccine approved for all ages.', url: '/en/media-room/press-releases/2026/2026-11-19-06-00-00-3406292' },
  { category: 'Investors', date: '30 Oct 2026', isoDate: '2026-10-30', title: 'Third-quarter results and an updated outlook', text: 'Sanofi reports double-digit sales growth and raises full-year guidance.', url: '/en/media-room/press-releases/2026/2026-10-30-06-30-00-3392028' },
  { category: 'Science', date: '20 Oct 2026', isoDate: '2026-10-20', title: 'New long-term duvakitug study results', text: 'Sanofi and Teva report phase 2b maintenance outcomes in inflammatory bowel disease.', url: '/en/media-room/press-releases/2026/2026-10-20-12-00-00-3384293' },
];
