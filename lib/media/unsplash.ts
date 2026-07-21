/** Curated Unsplash assets allowed via `next.config.ts` → images.unsplash.com */

const q = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=80`

export const unsplash = {
  heroWorkspace: q('photo-1497366216548-37526070297c', 2000, 1200),
  heroTeam: q('photo-1521737711867-e3b97375f902', 1600, 1000),
  /** Male professional — job-search / career hero */
  heroSeeking: q('photo-1560250097-0b93528c311a', 1200, 1400),
  aboutOffice: q('photo-1522071820081-009f0129c71c', 1400, 1000),
  contactDesk: q('photo-1553877522-43269d4ea984', 1200, 1400),
  dashboardPreview: q('photo-1551288049-bebda4e38f71', 1400, 900),
  authSide: q('photo-1486312338219-ce68d2c6f44d', 1200, 1600),
  careerStart: q('photo-1573497019940-1c28c88b4f3e', 1000, 1200),
  howItWorks: q('photo-1521791136064-7986c2920216', 1200, 1400),
  apiBanner: q('photo-1517245386807-bb43f82c33c4', 1200, 1400),
  collab: q('photo-1600880292203-757bb62b4baf', 1200, 800),
  news: [
    q('photo-1432888498266-38ffec3eaf0a', 900, 600),
    q('photo-1454165804606-c3d57bc86b40', 900, 600),
    q('photo-1556761175-5973dc0f32e7', 900, 600),
  ],
  testimonials: [
    q('photo-1494790108377-be9c29b29330', 160, 160),
    q('photo-1507003211169-0a1dd7228f2d', 160, 160),
    q('photo-1573496359142-b8d87734a5a2', 160, 160),
  ],
  categories: {
    engineering: {
      title: 'Engineering',
      blurb: 'Backend, frontend, and full-stack roles in one pipeline.',
      jobsLabel: '240+ tracked',
      image: q('photo-1517694712202-14dd9538aa97', 800, 600),
    },
    product: {
      title: 'Product',
      blurb: 'PM and product ops applications with clear stage tracking.',
      jobsLabel: '120+ tracked',
      image: q('photo-1460925895917-afdab827c52f', 800, 600),
    },
    design: {
      title: 'Design',
      blurb: 'UX, UI, and brand roles with interview prep in context.',
      jobsLabel: '90+ tracked',
      image: q('photo-1561070791-2526d30994b5', 800, 600),
    },
    data: {
      title: 'Data & analytics',
      blurb: 'Data science and analytics searches with conversion insight.',
      jobsLabel: '110+ tracked',
      image: q('photo-1551288049-bebda4e38f71', 800, 600),
    },
    remote: {
      title: 'Remote-first',
      blurb: 'Filter remote and hybrid roles without losing company context.',
      jobsLabel: '180+ tracked',
      image: q('photo-1522202176988-66273c2fd55f', 800, 600),
    },
    startups: {
      title: 'Startups',
      blurb: 'Fast-moving applications, founders, and multi-round interviews.',
      jobsLabel: '150+ tracked',
      image: q('photo-1556761175-b413da4baf72', 800, 600),
    },
  },
  companyMarks: [
    q('photo-1549923746-c502d488b3ea', 128, 128),
    q('photo-1560179707-f14e90ef3623', 128, 128),
    q('photo-1486406146926-c627a92ad1ab', 128, 128),
    q('photo-1497366754035-f200968a6e72', 128, 128),
    q('photo-1556761175-4b46a572b786', 128, 128),
    q('photo-1486406146926-c627a92ad1ab', 128, 128),
  ],
} as const
