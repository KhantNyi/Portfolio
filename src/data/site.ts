// Site and showcase metadata. Extended case studies live in studies.ts.

/** Names of the small line icons in src/components/Icon.astro. */
export type IconName =
  | 'tap'
  | 'chart'
  | 'bell'
  | 'video'
  | 'scan'
  | 'plate'
  | 'coin'
  | 'versus'
  | 'lock'
  | 'offline'
  | 'forecast'
  | 'zoom'
  | 'layers'
  | 'shield'
  | 'wallet'
  | 'updown'
  | 'clock'
  | 'train'
  | 'door'
  | 'stamp';

/** Names of the challenge diagrams in src/components/Graphic.astro. */
export type GraphicName =
  | 'rls'
  | 'queue'
  | 'forecast'
  | 'crop'
  | 'plates'
  | 'votes'
  | 'wallet'
  | 'odds'
  | 'cron'
  | 'pixels'
  | 'synth'
  | 'nobuild';

interface Step {
  icon: IconName;
  title: string;
  /** Keep this to one short sentence. */
  text: string;
}

interface Challenge {
  /** The diagram drawn above the text. */
  art: GraphicName;
  title: string;
  /** Keep this to one short sentence. */
  text: string;
}

export interface Project {
  /** Anchor id of the project on the page. */
  slug: string;
  /** Colour of the project's Challenges card. */
  accent: string;
  title: string;
  /** Two lines of display copy for the product showcase. */
  headline: [string, string];
  /** One sentence for the showcase and gallery. */
  summary: string;
  /** Introduction on the project page. */
  description: string;
  /** Why the main tools fit this project. */
  stackRationale: string;
  tags: string[];
  year: string;
  /** What kind of thing it is, e.g. "Progressive web app". */
  kind: string;
  role: string;
  links: { label: string; href: string }[];
  /**
   * The cover art. 'subu' and 'dotesy' are drawn in code; 'image' uses a file from /public.
   */
  cover: { type: 'subu' } | { type: 'dotesy' } | { type: 'image'; src: string; pixelated?: boolean };
  /** Original card format for projects without a full walkthrough. */
  story?: {
    /** One sentence, shown large. */
    problem: string;
    /** The drawing beside the problem: see src/components/Illustration.astro. */
    problemArt: 'calendar' | 'plate' | 'coins' | 'wander';
    /** Exactly three steps. */
    solution: Step[];
    /** Exactly three challenges. */
    challenges: Challenge[];
    stack: { group: string; items: string }[];
  };
}

export const site = {
  name: { first: 'Khant Nyi', last: 'Thu' },
  role: 'Computer Science Student',
  location: 'Bangkok, Thailand',
  email: 'khantnyithu@gmail.com',

  // Your photo in the hero (file lives in /public).
  portrait: '/portrait.jpg',

  // One line under your name in the hero.
  tagline: 'I like building things, figuring out how they work, and watching ideas come to life. Always curious, always learning.',

  // The large statement in the About section. Two or three sentences reads best.
  about:
    'I love to learn new things and build useful software. I’m currently building side projects and open to new work.',

  facts: [
    { label: 'Currently', value: 'Building side projects and open to new work' },
    { label: 'Stack', value: 'TypeScript, Next.js, React, Supabase and PostgreSQL, Python' },
    { label: 'Based in', value: 'Bangkok, Thailand' },
  ],

  projects: [
    {
      slug: 'spbag',
      accent: '#dda968',
      title: 'SPBag',
      headline: ['What should', 'go on sale?'],
      summary: 'SPBag’s shop agent checks sales, stock and margins, then drafts a discount for staff to review.',
      description: 'SPBag connects a bilingual storefront to a retail ERP. Staff can ask the shop agent to find slow sellers, revise a promotion and verify price changes in one conversation.',
      stackRationale: 'I built the storefront and retail ERP in Next.js, with orders and inventory in Supabase Postgres. Gemini can choose which checks to run. My code calculates prices and requires staff approval before saving them.',
      tags: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Gemini'],
      year: '2026',
      kind: 'AI shop agent · E-commerce & ERP',
      role: 'Design and development',
      links: [{ label: 'See the agent', href: '/work/spbag/#demo' }],
      cover: { type: 'image', src: '/projects/spbag/proposal.webp' },
    },
    {
      slug: 'athone-sayate',
      accent: '#e8744f',
      title: 'Athone Sayate',
      headline: ['Two taps.', 'Expense logged.'],
      summary: 'Track spending offline, forecast the month ahead and get reminders before bills are due.',
      description:
        'Athone Sayate ("Expenses" in Burmese) is a personal expense tracker built as an installable progressive web app. Log spending in a couple of taps, see where the month is heading before it gets away from you, and keep recurring bills from going unnoticed.',
      stackRationale:
        'I built the Next.js app as a PWA so I could log expenses offline. When purchases sync, row-level security in Supabase keeps each person’s ledger private.',
      tags: ['Next.js', 'TypeScript', 'Supabase', 'PWA'],
      year: '2026',
      kind: 'Progressive web app',
      role: 'Design and development',
      links: [
        { label: 'Live site', href: 'https://athonesayate.vercel.app/' },
        { label: 'Source code', href: 'https://github.com/KhantNyi/AthoneSayate' },
      ],
      cover: { type: 'subu' },
    },
    {
      slug: 'saferide',
      accent: '#5b9bff',
      title: 'SafeRide',
      headline: ['A second look', 'at every ride.'],
      summary: 'Computer vision that spots riders without helmets and reads their plates.',
      description:
        'SafeRide is a senior-project computer vision web app for detecting motorcycle helmet violations and capturing license plate evidence.',
      stackRationale:
        'I paired YOLO with ByteTrack so SafeRide could check the same rider across several frames. PaddleOCR reads multiple images of the plate so the system can compare readings when a digit is blurry.',
      tags: ['Next.js', 'FastAPI', 'YOLO', 'PaddleOCR'],
      year: '2026',
      kind: 'Computer vision web app',
      role: 'Senior project',
      links: [{ label: 'Source code', href: 'https://github.com/KhantNyi/SafeRide' }],
      cover: { type: 'image', src: '/projects/saferide.webp' },
    },
    {
      slug: 'dotesy',
      accent: '#2fd492',
      title: 'Dotesy',
      headline: ['Real matches.', 'Play money.'],
      summary: 'Predict esports results, challenge friends and climb the leaderboard.',
      description:
        'I wanted a reason to care about an esports match even when I had no favorite team. Picking a winner before the first round gave me someone to root for. I built Dotesy so friends could make their picks with play money and see who called it right.',
      stackRationale:
        'I chose Postgres on Supabase so a balance change and its ledger entry could succeed or fail together. GitHub Actions lets me check results about every ten minutes without running a server around the clock.',
      tags: ['Next.js', 'TypeScript', 'Supabase', 'Web Push'],
      year: '2026',
      kind: 'Progressive web app',
      role: 'Design and development',
      links: [{ label: 'Live site', href: 'https://dotesy.vercel.app/' }],
      cover: { type: 'dotesy' },
      story: {
        problem: 'Calling a match is more fun with stakes, but real money is a bad idea.',
        problemArt: 'coins',
        solution: [
          { icon: 'coin', title: 'Bet play money', text: 'Stake imaginary Cash on five games, singly or as parlays.' },
          { icon: 'versus', title: 'Challenge friends', text: 'Head-to-head battles and a shared leaderboard.' },
          { icon: 'bell', title: 'Settle automatically', text: 'Results arrive as a push notification.' },
        ],
        challenges: [
          {
            art: 'wallet',
            title: 'A wallet the browser cannot touch',
            text: 'Every balance change runs inside a locked database function.',
          },
          {
            art: 'odds',
            title: 'Odds that move',
            text: 'The server reprices each bet and asks you to confirm any change.',
          },
          {
            art: 'cron',
            title: 'Settling on a free tier',
            text: 'A scheduled job settles everything about every ten minutes.',
          },
        ],
        stack: [
          { group: 'Frontend', items: 'Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui' },
          { group: 'Backend', items: 'Supabase (PostgreSQL, Auth, Realtime), Postgres RPCs for the wallet' },
          { group: 'Automation', items: 'GitHub Actions and Vercel Cron for settlement, Web Push' },
          { group: 'Data', items: 'PandaScore, football-data.org' },
        ],
      },
    },
    {
      slug: 'tabi',
      accent: '#f29bb7',
      title: 'Tabi',
      headline: ['Japan, at', 'your own pace.'],
      summary: 'A slow, no-fail pixel-art journey through Japan, drawn and scored entirely in code.',
      description:
        'Tabi ("journey" in Japanese) is a top-down pixel-art game about wandering Japan with nothing to win or lose. Ride the train between districts, step into shops and temples, collect stamps and pet the cats.',
      stackRationale:
        'I wanted to make the art and music entirely in code. With JavaScript, I could draw each street pixel by pixel on Canvas and use Web Audio to play the soundtrack note by note.',
      tags: ['JavaScript', 'Canvas', 'Web Audio', 'WebRTC'],
      year: '2026',
      kind: 'Browser game',
      role: 'Design and development',
      links: [
        { label: 'Play it', href: 'https://play-tabi.vercel.app/' },
        { label: 'Source code', href: 'https://github.com/KhantNyi/tabi' },
      ],
      cover: { type: 'image', src: '/projects/tabi.webp', pixelated: true },
    },
  ] as Project[],

  socials: [
    { label: 'GitHub', href: 'https://github.com/KhantNyi' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  ],
};
