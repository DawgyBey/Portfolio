/**
 * Your projects. Add as many as you like.
 *  - cover: optional image path (put files in /public/projects, e.g. '/projects/lumina.jpg').
 *           Without it, a generated art tile with the ASCII sketch is used.
 *  - link:  where clicking the tile goes.
 */
export const PROJECTS = [
  {
    id: 'M_001',
    name: 'Lumina',
    kind: 'Academic Project',
    year: '2026',
    desc: 'A seamless fusion of computer vision and architectural glass. Designed to empower the modern campus with Invisible Intelligence.',
    stack: ['Computer Vision', 'Smart Mirror', 'IoT'],
    link: 'https://github.com/sunwaycollege-research/lumina_smart_mirror',
    cover: '/lumina.png',
    ascii: [
      '┌──────────────────┐',
      '│  ◉  LUMINA  ◉    │',
      '│  ┌────────────┐  │',
      '│  │ face.detect│  │',
      '│  │ ████████░░ │  │',
      '│  └────────────┘  │',
      '└──────────────────┘',
    ],
  },
  {
    id: 'M_002',
    name: 'Incanto',
    kind: 'Personal Project',
    year: '2026',
    desc: 'An AI-powered gift and product finder that helps users discover personalized recommendations using intelligent matching and real-time e-commerce data.',
    stack: ['Recommender', 'NLP Matching', 'Live Data'],
    link: 'https://github.com/DawgyBey/Incanto',
    cover: '/incanto.png',
  },
  {
    id: 'M_003',
    name: 'LaxShobha',
    kind: 'Personal Project',
    year: '2026',
    desc: 'A full-stack e-commerce platform for traditional fashion, built with Next.js and TypeScript, with product management, authentication, collections, and a simple WhatsApp-based ordering flow.',
    stack: ['Next.js', 'TypeScript'],
    link: 'https://github.com/DawgyBey/LAXSHOBA',
    cover: '/LaxShobha.png',
  },
  {
    id: 'M_004',
    name: 'Is It Sarcasm?',
    kind: 'Personal Project',
    year: '2026',
    desc: 'A Flask-based sarcasm detector that uses TF-IDF and Logistic Regression to classify sentences, trained across Reddit, news headlines, tweets, iSarcasmEval, and Sarcasm Corpus V2.',
    stack: ['Flask', 'Machine Learning', 'HTML'],
    link: 'https://github.com/DawgyBey/isitsarcasm',
    cover: '/isitsarcasm.png',
    ascii: [
      '┌──────────────────┐',
      '│  ?  SARCASM  ?   │',
      '│  text ──► vector │',
      '│  vector ──► model│',
      '│  model ──► score │',
      '└──────────────────┘',
    ],
  },
]
