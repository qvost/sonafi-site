export const imagePath = (name: string) => `/images/${name}`;
export const officialSite = 'https://www.sanofi.com';
export const researchDate = '22 December 2026';
export const partnershipUrl = `${officialSite}/en/tour-de-france-major-partner-sponsor-white-jersey-sports-healthcare`;
export const sources = {
  strategy: `${officialSite}/en/media-room/press-releases/2026/2026-12-09-12-30-00-3418115`,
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
    description: 'The FDA approved Dupixent as an add-on maintenance treatment for adults with inadequately controlled COPD and an eosinophilic phenotype. The BOREAS and NOTUS studies supported this approval.',
    source: 'https://www.sanofi.com/en/media-room/press-releases/2024/2024-09-27-13-35-00-2954551',
  },
  {
    name: 'Cenrifki', generic: 'tolebrutinib', area: 'Neurology', status: { kind: 'approved', region: 'EU' },
    mechanism: 'Brain-penetrant BTK inhibition', condition: 'Secondary progressive multiple sclerosis', trial: 'NCT04411641',
    description: 'The European Commission approved Cenrifki on 23 June 2026 for secondary progressive multiple sclerosis without relapses in the last two years. The decision drew on the HERCULES study and supporting data from GEMINI 1 and 2.',
    source: 'https://www.sanofi.com/en/media-room/press-releases/2026/2026-06-23-05-00-00-3315699',
  },
  {
    name: 'Duvakitug', generic: 'SAR447189', area: 'Immunology', status: { kind: 'investigational', phase: 'Phase 3' },
    mechanism: 'TL1A-targeting antibody', condition: "Crohn's disease and ulcerative colitis", trial: 'NCT07184931',
    description: "Sanofi and Teva are studying duvakitug in phase 3 trials for Crohn's disease and ulcerative colitis. The STARSCAPE-1 study focuses on moderately to severely active Crohn's disease. Duvakitug is investigational.",
    source: 'https://www.sanofi.com/en/clinical-trials/nct07184931',
  },
  {
    name: 'Beyfortus', generic: 'nirsevimab-alip', area: 'RSV prevention', status: { kind: 'approved', region: 'US' },
    mechanism: 'RSV-targeting monoclonal antibody', condition: 'Prevention of RSV lower respiratory tract disease', trial: 'NCT03979313',
    description: 'Beyfortus is a long-acting antibody. Its US approval covers newborns and infants born during or entering their first RSV season. It also covers children up to 24 months old who remain at risk of severe RSV disease through their second season.',
    source: 'https://products.sanofi.us/beyfortus/beyfortus.pdf',
  },
  {
    name: 'Altuviiio', generic: 'efanesoctocog alfa', area: 'Rare diseases', status: { kind: 'approved', region: 'US' },
    mechanism: 'Factor VIII replacement', condition: 'Hemophilia A', trial: 'NCT04161495',
    description: 'Altuviiio replaces factor VIII in adults and children with hemophilia A. Its US approval covers routine prevention of bleeding, treatment of bleeding episodes and management of bleeding around surgery.',
    source: 'https://products.sanofi.us/altuviiio/altuviiio.pdf',
  },
];
export const therapyAreas: TherapyArea[] = ['Immunology', 'Neurology', 'Rare diseases', 'RSV prevention'];

export const patientStories = [
  {
    name: 'Céline', country: 'France', role: 'World champion para-surfer', condition: 'Living with multiple sclerosis',
    image: 'celine-para-surfer-main_20251028131729.jpg',
    url: '/en/chasing-miracles/people-stories/celine-story-multiple-sclerosis',
    text: 'Céline lives with secondary progressive multiple sclerosis. Her coach helps her into the water and onto a custom surfboard. She captains the French para-surfing team and has won two world titles.',
  },
  {
    name: 'Xavier', country: 'United States', role: 'Filmmaker and advocate', condition: 'Living with type 1 diabetes',
    image: 'xavier-video-thumbnail_20251028131835.jpg',
    url: '/en/chasing-miracles/people-stories/xavier-story-autoimmune-type-one-diabetes',
    text: 'Xavier was 18 when he was diagnosed with type 1 diabetes. As a filmmaker in Los Angeles, he wants more people with diabetes to see their lives reflected on screen.',
  },
  {
    name: 'Wei', country: 'China', role: 'Principal scientist at Sanofi', condition: 'AI research at Sanofi',
    image: 'wei-artificial-intelligence-main_20251028131631.jpg',
    url: '/en/chasing-miracles/people-stories/wei-story-artificial-intelligence-sanofi-china',
    text: 'Wei Jiang works on artificial intelligence in drug development at Sanofi in China. She gives herself 24 hours to celebrate a milestone before choosing her next goal.',
  },
];
export type PatientStory = typeof patientStories[number];

export const companyNews = [
  {
    category: 'Science', date: '18 Dec 2026', isoDate: '2026-12-18',
    title: 'Japan expands Dupixent approval for chronic spontaneous urticaria',
    text: 'The approval now includes children aged 2 to 11 whose symptoms remain poorly controlled with existing treatment.',
    url: '/en/media-room/press-releases/2026/2026-12-18-06-00-00-3424171',
  },
  {
    category: 'Company', date: '17 Dec 2026', isoDate: '2026-12-17',
    title: 'Sanofi and Cheplapharm sign a partnership agreement',
    text: 'The agreement would transfer 20 medicines and three manufacturing sites to Cheplapharm, subject to regulatory approval.',
    url: '/en/media-room/press-releases/2026/2026-12-17-17-00-00-3423931',
  },
  {
    category: 'Investors', date: '9 Dec 2026', isoDate: '2026-12-09',
    title: 'Sanofi outlines its research investment plans',
    text: 'Sanofi plans to direct about 80% of its pipeline investment to immunology, rare diseases and vaccines.',
    url: '/en/media-room/press-releases/2026/2026-12-09-12-30-00-3418115',
  },
  {
    category: 'Company', date: '2 Dec 2026', isoDate: '2026-12-02',
    title: 'Sanofi names Khadija Ben Hammada chief people officer',
    text: 'She will join the executive committee on 5 March 2027 and report to CEO Belén Garijo.',
    url: '/en/media-room/press-releases/2026/2026-12-02-06-30-00-3413647',
  },
];
