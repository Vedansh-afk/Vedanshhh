import type { SubjectId, SubjectMeta } from '../types';

export const HERO_STUDY_IMAGE = '/src/assets/images/hero_study_desk_1797855904091.jpg';

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'science',
    label: 'Science',
    shortLabel: 'Science',
    description: 'Nutrition, heat, acids & bases, light, electric current, and life processes.',
    chapters: ['Nutrition in Plants', 'Heat & Temperature', 'Acids, Bases and Salts', 'Light & Reflection', 'Respiration in Organisms'],
    accentHex: '#059669',
    softBgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
    dotColor: '#059669',
    image: '/src/assets/images/subject_science_1797855903672.jpg',
  },
  {
    id: 'mathematics',
    label: 'Mathematics',
    shortLabel: 'Maths',
    description: 'Integers, fractions, simple equations, lines & angles, triangles, and percentages.',
    chapters: ['Integers', 'Fractions & Decimals', 'Simple Equations', 'Lines and Angles', 'Comparing Quantities'],
    accentHex: '#4F46E5',
    softBgClass: 'bg-indigo-50',
    textClass: 'text-indigo-700',
    borderClass: 'border-indigo-200',
    dotColor: '#4F46E5',
    image: '/src/assets/images/subject_math_1797855905160.jpg',
  },
  {
    id: 'english',
    label: 'English',
    shortLabel: 'English',
    description: 'Reading comprehension, tenses, active & passive voice, vocabulary, and grammar.',
    chapters: ['Tenses & Verb Forms', 'Active & Passive Voice', 'Reported Speech', 'Prepositions & Conjunctions', 'Reading Comprehension'],
    accentHex: '#D97706',
    softBgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-200',
    dotColor: '#D97706',
    image: '/src/assets/images/subject_english_1797855905918.jpg',
  },
  {
    id: 'history',
    label: 'History',
    shortLabel: 'History',
    description: 'Medieval kingdoms, Delhi Sultans, Mughal Empire, architecture, and cultural movements.',
    chapters: ['Kings and Kingdoms', 'The Delhi Sultans', 'The Mughal Empire', 'Devotional Paths', 'Eighteenth-Century Formations'],
    accentHex: '#E11D48',
    softBgClass: 'bg-rose-50',
    textClass: 'text-rose-700',
    borderClass: 'border-rose-200',
    dotColor: '#E11D48',
    image: '/src/assets/images/subject_social_studies_1797855905058.jpg',
  },
  {
    id: 'geography',
    label: 'Geography',
    shortLabel: 'Geography',
    description: 'Our environment, inside the Earth, atmosphere, water cycle, and human settlements.',
    chapters: ['Environment', 'Inside Our Earth', 'Our Changing Earth', 'Air & Atmosphere', 'Water Cycle & Oceans'],
    accentHex: '#0284C7',
    softBgClass: 'bg-sky-50',
    textClass: 'text-sky-700',
    borderClass: 'border-sky-200',
    dotColor: '#0284C7',
  },
  {
    id: 'civics',
    label: 'Civics',
    shortLabel: 'Civics',
    description: 'Equality in democracy, state government, media, markets, and social justice.',
    chapters: ['On Equality', 'Role of Government in Health', 'How the State Government Works', 'Understanding Media', 'Markets Around Us'],
    accentHex: '#0D9488',
    softBgClass: 'bg-teal-50',
    textClass: 'text-teal-700',
    borderClass: 'border-teal-200',
    dotColor: '#0D9488',
  },
  {
    id: 'computer',
    label: 'Computer Science',
    shortLabel: 'Computers',
    description: 'Number systems, flowcharts, HTML basics, spreadsheets, Python intro, and cyber safety.',
    chapters: ['Binary Number System', 'Algorithms & Flowcharts', 'HTML & Web Basics', 'Spreadsheet Formulas', 'Cyber Safety'],
    accentHex: '#2563EB',
    softBgClass: 'bg-blue-50',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-200',
    dotColor: '#2563EB',
  },
  {
    id: 'gk',
    label: 'General Knowledge',
    shortLabel: 'GK',
    description: 'World capitals, space exploration, inventions, sports, and current environmental awareness.',
    chapters: ['Solar System & Space', 'Famous Inventions', 'World Capitals & Flags', 'Environmental Milestones', 'Awards & Sports'],
    accentHex: '#7C3AED',
    softBgClass: 'bg-violet-50',
    textClass: 'text-violet-700',
    borderClass: 'border-violet-200',
    dotColor: '#7C3AED',
  },
];

export const SUBJECT_MAP: Record<SubjectId, SubjectMeta> = SUBJECTS.reduce(
  (acc, meta) => {
    acc[meta.id] = meta;
    return acc;
  },
  {} as Record<SubjectId, SubjectMeta>
);

export function getSubjectMeta(id: SubjectId): SubjectMeta {
  return SUBJECT_MAP[id] ?? SUBJECTS[0];
}
