export const github = 'https://github.com/SenuraWaidyarathna'
export const linkedin = 'https://www.linkedin.com/in/senura-waidyarathna/'
const cases = github + '/SenuraWaidyarathna/blob/main/case-studies.md#'
const store = github + '/Autoparts-hub'
const api = github + '/parts-reservation-api'

export const work = [
  {
    name: 'AutoParts Hub',
    credit: 'Personal coursework',
    stack: 'JavaScript · HTML · CSS',
    summary:
      'A searchable storefront for 51 auto parts, with a cart that follows shoppers across five pages.',
    question: 'What if two parts share a name?',
    decision:
      'Two timing belts in my catalogue have the same display name. I gave each part a permanent SKU so removing one leaves the other in the cart. The cart and the product cards also read their prices from the same source.',
    check:
      'Add an OEM oil filter twice, open Brands and reload. The cart should still show two units at LKR 9,200. Remove both and the total should return to zero.',
    tests: 11,
    testUrl: store + '/blob/main/store.test.mjs',
    links: [
      ['Live demo', 'https://senurawaidyarathna.github.io/Autoparts-hub/'],
      ['Source code', store],
    ],
  },
  {
    name: 'Parts Reservation API',
    credit: 'AI-assisted learning project',
    stack: 'Node.js · SQLite',
    summary:
      'A local API that tests what happens when two buyers try to reserve the last timing belt.',
    question: 'Who gets the last unit?',
    decision:
      'The service checks stock and creates a hold in one SQLite transaction. This keeps two buyers from claiming the same part. The trade-off is that updates to unrelated parts also wait for the writer lock.',
    check:
      'Two workers compete for a single unit. Only one hold should succeed. A retry with the winning request’s key should return that hold without reducing stock again.',
    tests: 8,
    testUrl: api + '/blob/main/reservations.test.js',
    links: [
      ['Source code', api],
      ['Inventory logic', api + '/blob/main/inventory.js'],
    ],
  },
  {
    name: 'Bakery Storefront',
    credit: 'ORAYEN concept',
    stack: 'React · Sanity',
    summary:
      'A storefront concept that lets a bakery owner change the menu without a code release.',
    question: 'Who changes the menu tomorrow?',
    decision:
      'I connected React to a Sanity catalogue. The owner can update product details in the CMS while the storefront controls how they appear. Now the storefront depends on a network request to get its menu.',
    check:
      'I would disconnect the browser as the menu loads. A failed request needs a retry option, while an empty menu needs a clear message about availability.',
    links: [
      ['Read case study', cases + 'a-bakery-menu-that-the-owner-can-change'],
    ],
  },
  {
    name: 'ORAYEN Website',
    credit: 'ORAYEN team project',
    stack: 'React · Supabase · Cloudflare',
    summary:
      'Responsive pages, database integration and a release investigation for our studio website.',
    question: 'Why was a successful release blank?',
    decision:
      'The server returned the page, but the browser refused to run its JavaScript. I traced the issue to the content type of the script files and corrected the response headers while keeping strict type checking enabled.',
    check:
      'I checked the assets and public catalogue. My release review now includes the rendered page, the file types, a visitor journey and a known working version to roll back to.',
    links: [
      [
        'Read case study',
        cases + 'a-release-that-looked-successful-but-showed-a-blank-page',
      ],
    ],
  },
]
export type Project = (typeof work)[number]
export const metrics = [
  [work.length, 'Featured projects', '#work'],
  [
    work.reduce((n, p) => n + (p.tests ?? 0), 0),
    'Automated tests',
    '#engineering',
  ],
  [
    work.filter((p) => p.credit.startsWith('ORAYEN')).length,
    'Case studies',
    '#cases',
  ],
] as const
export const experience = [
  [
    'Co-founder & Developer',
    'ORAYEN',
    'I work with my co-founders on websites for local businesses, from the first conversation about their needs to connecting data and checking the release.',
  ],
  [
    'BSc (Hons) Computer Science',
    'University of Bedfordshire',
    'Studying at SLIIT City Uni in Kandy. My coursework in web development and data systems feeds into the projects I build outside class.',
  ],
  [
    'AI Foundations',
    'OpenAI Academy',
    'Completed the AI Foundations certificate. I also use AI in learning projects and check the results with tests I can run locally.',
  ],
]

export const toolkit = [
  'React',
  'TypeScript',
  'JavaScript',
  'HTML',
  'CSS',
  'Node.js',
  'PHP',
  'Python',
  'C++',
  'Java',
  'PostgreSQL',
  'MySQL',
  'SQLite',
  'Supabase',
  'Sanity',
  'Git',
  'GitHub',
  'npm',
  'Vite',
  'Cloudflare',
] as const

export const capabilities = [
  {
    title: 'Responsive websites',
    tools: 'React · JavaScript · CSS',
    detail:
      'At ORAYEN, I build pages that work on a phone as well as a laptop. For our contact form, I added progress and confirmation states so visitors can tell when an enquiry goes through.',
  },
  {
    title: 'Content management',
    tools: 'Supabase · PostgreSQL · Sanity',
    detail:
      'I connected our public portfolio to a staff dashboard. The team can edit a project, choose its position and publish it without asking a developer to change the page.',
  },
  {
    title: 'APIs and access control',
    tools: 'Node.js · SQL · Supabase Auth',
    detail:
      'I worked on the boundary between public projects and private enquiries. I used row-level security to limit what visitors can read and added multi-factor sign-in for staff.',
  },
  {
    title: 'Testing and releases',
    tools: 'Git · GitHub · Cloudflare',
    detail:
      'When a release left our site blank, I traced the problem to the way the server labelled JavaScript files. Now I check the page in a browser, test key actions and keep a working version ready for rollback.',
  },
] as const
