import type { OrigamiName } from './origami';
// The copy on the landing page is a draft for Zoe's review before public launch.
export const profile = {
  name: 'Zoe Gong',
  descriptor: 'Private equity investor and AI builder, based in London.',
  bio: 'I grew up in Hong Kong, where I co-founded my first venture as a teenager, and came to London to study philosophy and mathematics at UCL. Today I work in private equity at Goldman Sachs, and outside of it, I’m a builder: on my own startup and on hackathon projects in physical AI.',
  // Phrases wrapped in ** are highlighted on the page.
  goal: ['I’m drawn to **steep learning curves** and being close to the **frontier of AI**, where my understanding of the world is constantly challenged and renewed. Studying philosophy and maths taught me to **see the bigger picture**, reason from general principles and work through their practical implications.', 'I enjoy taking an idea from its earliest stages, bringing gifted minds together around a **shared vision** and taking responsibility for what it becomes. At the moment, I’m particularly curious about **AI infrastructure and economics**, from inference and compute efficiency to token usage and pricing optimisation.'],
  location: 'London, United Kingdom',
  github: 'https://github.com/SummerRainZozo',
  linkedin: 'https://www.linkedin.com/in/zoe-gong-28a278230/',
  // Add an address here to show an email link in Get in touch, e.g. email: 'name@example.com'.
  email: undefined as string | undefined,
};

// The About section, told in order.
export const journey = [
  { stage: 'Hong Kong', title: 'Co-founded Sparkling', text: 'Oversaw the entire operation of a teenage entrepreneurship organisation, then built its Hong Kong branch from scratch and raised about £20,000 for a competition to select and fund the most promising ideas.' },
  { stage: 'University College London', title: 'Philosophy and Mathematics', text: 'First Class Honours and the Dean’s List, specialising in modal logic, large language models and algebra.' },
  { stage: 'Goldman Sachs, London', title: 'Private equity', text: 'Underwriting and investing in businesses, with exposure to technology, industrials and healthcare. Beyond the usual junior remit, I also support my deal lead on deal-term negotiations and legal matters.' },
  { stage: 'Now', title: 'Building in AI', text: 'Founding Lofer, a health tech wearable, and placing third at the Physical AI Hack with Bench Buddy, sponsored by ElevenLabs, microAGI and NEA.' },
];
export const sections = [
  { id: 'about', title: 'About', description: 'Background, motivations and ethos.' },
  { id: 'work', title: 'Selected work', description: 'Projects, ventures and experiments.' },
  { id: 'life', title: 'Life beyond work', description: 'When I step away from the screen, you’ll usually find me at the piano, on a tennis court or in a café.' },
] as const;
export type Project = {
  name: string; category?: string; type: string; description: string; origami: OrigamiName;
  facts?: string; hook?: [question: string, scenario: string]; summary?: string | string[]; highlightsTitle?: string; highlights?: { title: string; text: string }[]; note?: string;
  musicTaste?: { genres: string[]; band: string };
  url?: string; linkLabel?: string; linkNote?: string; // `after` places an image after the summary, a highlight (by its title) or the note.
  images?: { src: string; width: number; height: number; caption: string; after: string }[];
};
export const projects: Project[] = [
  {
    name: 'Lofer', category: 'Entrepreneurship', type: 'Hardware & AI', origami: 'lofer',
    description: 'A health tech wearable startup combining modular hardware and software for more accessible, personalised care at home.',
    facts: 'Founder · In development',
    hook: ['Have you ever made a sore muscle worse, by massaging it the wrong way or overdoing it with a massage gun?', 'Now imagine the only fix left is an overpriced physiotherapy session, three weeks away, at a time that doesn’t fit your schedule.'],
    summary: 'Lofer is built for that moment. It’s an AI-powered smart wearable for personalised muscle care: you describe what you feel, and it suggests where your body needs the most care, designs a session for you, then delivers it with heat, micro-current stimulation and deep-vibration massage.',
    highlightsTitle: 'How it works',
    highlights: [
      { title: 'Listens', text: 'Asks about your symptoms one question at a time, and lets you tap the body or just say “more towards the back”.' },
      { title: 'Checks', text: 'Guides a simple movement check before the session and again afterwards, to see what changed.' },
      { title: 'Soothes', text: 'Delivers heat, micro-current and vibration from one wearable, within built-in safety limits.' },
      { title: 'Learns', text: 'Records settings and how you responded to shape future care, and suggests seeing a professional when your answers call for it.' },
    ],
    note: 'The Lofer tile has a wavy, six-lobed edge. Tiles latch edge to edge, so two wrap an elbow, three make a knee band and six cover the back.',
    url: 'https://lofercare.github.io/', linkLabel: 'Visit the Lofer website',
    images: [
      { src: '/lofer/hero.jpg', width: 1440, height: 900, caption: 'The Lofer tile: heat, micro-current and vibration in one wearable', after: 'summary' },
      { src: '/lofer/app.jpg', width: 1280, height: 1364, caption: 'The app: it asks about your symptoms, pinpoints the area and checks a movement', after: 'Checks' },
      { src: '/lofer/loop.jpg', width: 1280, height: 1259, caption: 'The Lofer Loop: listen, analyse, verify, soothe, reassess, learn', after: 'Learns' },
      { src: '/lofer/tile.jpg', width: 1280, height: 1764, caption: 'One small tile, four functions', after: 'Soothes' },
      { src: '/lofer/inside.jpg', width: 1440, height: 1180, caption: 'Inside Lofer: silicone cover, battery, custom circuit board and chassis', after: 'note' },
    ],
  },
  {
    name: 'Bench Buddy', category: 'Hackathon', type: 'Physical AI', origami: 'benchBuddy',
    description: 'A real-time, vision-guided assistant that helps users assemble electronics and troubleshoot problems.',
    facts: '3rd place · Physical AI Hack, October 2026 · Team of three',
    summary: 'A second pair of eyes and hands at your electronics bench. Bench Buddy knows your parts, watches your board through a camera, probes your circuit and tells you, out loud, why it isn’t working.',
    highlightsTitle: 'What it does',
    highlights: [
      { title: 'Watches the build', text: 'Vision checks every settled change against the current instruction and the whole circuit.' },
      { title: 'Speaks up', text: 'A clear mistake triggers an immediate spoken correction, naming the hole it saw and the move it intended.' },
      { title: 'Stays hands-free', text: 'It listens through the microphone, so you can ask “can you check?” without putting the parts down.' },
      { title: 'Mirrors the board', text: 'A live 3D twin of the breadboard follows the real build step by step.' },
    ],
    note: 'Built with Bruno Hawkins and Parthiv Naidu at a hackathon sponsored by ElevenLabs, microAGI and NEA.',
    url: 'https://github.com/SummerRainZozo/bench-buddy-physical-ai-hack', linkLabel: 'View the code on GitHub',
    linkNote: 'It runs locally with a camera and an Arduino, so there is no hosted demo.',
    images: [
      { src: '/bench-buddy/landing.jpg', width: 1440, height: 900, caption: 'Landing: tell it your parts and it picks a circuit', after: 'summary' },
      { src: '/bench-buddy/conversation.jpg', width: 1440, height: 900, caption: 'Talking to the agent: it hears your parts and plans a seven-step build', after: 'Stays hands-free' },
      { src: '/bench-buddy/checks.jpg', width: 1440, height: 900, caption: 'Building: each step is checked before the next, with target rows lit on the board', after: 'Mirrors the board' },
    ],
  },
  {
    name: 'Sparkling', category: 'Entrepreneurship', type: 'Entrepreneurship', origami: 'sparkling',
    description: 'A teenage entrepreneurship initiative co-founded and built from the ground up in Hong Kong.',
    facts: 'Co-founder · Hong Kong branch lead · ~£20,000 raised',
    summary: [
      'I co-founded Sparkling to bridge the funding gap for teenage entrepreneurs. We wanted to give young people with ambitious ideas, but limited access to capital and professional networks, a genuine opportunity to turn their ideas into reality.',
      'I built our Hong Kong branch from scratch and led its operations end-to-end, from marketing and founder recruitment to organising roadshows across five cities. I pitched directly to banks and investors, raising approximately £20,000 to fund our entrepreneurship competition.',
      'We received over 200 applications and brought together more than 10 judges from leading universities, including a Nobel laureate, to select the top 10 candidates for funding. Sparkling was my first real experience of building an organisation from the ground up. It taught me how to bring people together around a shared vision, earn their trust and turn an ambitious idea into something tangible.',
    ],
  },
  {
    name: 'Vibe Trading', category: 'Personal projects', type: 'Markets & software', origami: 'vibeTrading',
    description: 'A paper-trading platform for building, testing and running trading strategies, with a broker’s research and order tools beside them.',
    facts: 'Personal project · Next.js and PostgreSQL on Vercel · Alpaca paper trading',
    summary: [
      'Vibe Trading started as a toolbox that gathered the most useful parts of trading in one simple place. It has grown into a quant trading platform: I can build a strategy from a library of factors, test it on years of history and let a bot run it with paper money, without juggling a broker, a charting site and a financial data site.',
      'It has two workspaces. Quant Trading is for systematic strategies: design, backtest, automate and monitor. Manual Trading is for my own decisions: screen the market, research a company and place an order.',
    ],
    highlightsTitle: 'What you can do',
    highlights: [
      { title: 'Strategy Lab', text: 'Build a strategy from scratch or from a template: choose the tickers, pick factors such as momentum, relative strength and volatility, then set the buy and sell rules, sizing and risk limits. It explains the strategy in plain English and shows what it would hold today.' },
      { title: 'Backtesting', text: 'Test a portfolio on years of daily prices, after trading costs and against a benchmark: return, Sharpe ratio, drawdown and monthly returns, with an out-of-sample check, parameter sensitivity and walk-forward validation to guard against overfitting.' },
      { title: 'Trading bot', text: 'Run a tested strategy automatically with paper money. Every order is checked against the strategy’s risk limits first, and an emergency stop halts everything.' },
      { title: 'Screener', text: 'Filter over 13,000 US stocks and funds by size, valuation multiples, sector and more, rank what is left and send the picks to Strategy Lab.' },
      { title: 'Research', text: 'Explore daily price charts from 30 days to full history, company metrics, full financial statements and an editable table of comparable companies.' },
      { title: 'Orders', text: 'Place stock and option orders: market, limit, stop and stop-limit, with bracket and OCO exits and extended-hours limit orders.' },
    ],
    note: 'Every manual order goes through a review that expires after two minutes and an explicit confirmation, and the server checks buying power, holdings and the trading session again before sending it. The bot stays off until I switch it on for a backtested strategy. Everything connects only to Alpaca’s paper API, so no real money is ever at risk.',
    url: 'https://vibe-trading-self.vercel.app/', linkLabel: 'Open the live app',
    linkNote: 'Sign-in only: the app is connected to a private Alpaca paper account.',
    images: [
      { src: '/vibe-trading/overview.jpg', width: 1440, height: 900, caption: 'Overview: the practice portfolio, its strategies and positions', after: 'summary' },
      { src: '/vibe-trading/strategy-lab.jpg', width: 1440, height: 900, caption: 'Strategy Lab: factors picked from a library, each with its formula, lookback and weight', after: 'Strategy Lab' },
      { src: '/vibe-trading/strategy-summary.jpg', width: 1440, height: 900, caption: 'What the strategy does, in plain English, and what it would hold today', after: 'Strategy Lab' },
      { src: '/vibe-trading/backtest.jpg', width: 1440, height: 900, caption: 'A multi-factor backtest against SPY: metrics, portfolio value and drawdown', after: 'Backtesting' },
      { src: '/vibe-trading/screener.jpg', width: 1440, height: 900, caption: 'Screener: companies over $100bn at under 20× EBITDA, ranked by market cap', after: 'Screener' },
      { src: '/vibe-trading/research.jpg', width: 1440, height: 900, caption: 'Stock research: a year of daily prices', after: 'Research' },
      { src: '/vibe-trading/financials.jpg', width: 1440, height: 900, caption: 'Financial statements: the latest quarter and four fiscal years side by side', after: 'Research' },
      { src: '/vibe-trading/order.jpg', width: 1440, height: 900, caption: 'Paper order: the ticket, the trading session and a summary before review', after: 'Orders' },
    ],
  },
  {
    name: 'Nook', category: 'Personal projects', type: 'Productivity', origami: 'nook',
    description: 'A to-do list for my Mac that tells me what to start first, with the song I’m playing beside it.',
    facts: 'Personal project · Mac app built with Claude · For my own use',
    summary: [
      'Most to-do lists sort by deadline, which hides big pieces of work until it is too late to start them. Nook puts first what I need to start first: a report due on Friday can sit above a call due today, because it takes days rather than minutes.',
      'I built it for myself as a small Mac app. It fills one screen with soft colour blocks: my to-dos on the right, and whatever I’m playing on Spotify on the left.',
    ],
    highlightsTitle: 'How it works',
    highlights: [
      { title: 'Type it as you’d say it', text: 'Write “Call dentist Monday 5pm” and Nook takes the day and time from the words. A row of days underneath lets me pick one by hand.' },
      { title: 'Start first, not due first', text: 'Claude judges how long each to-do takes and how much it matters, and Nook works out the last day to start it. The top row says “Start here” and why. Late rows turn pale red, today’s pale blue.' },
      { title: 'Suggestions from my day', text: 'When I turn it on, Claude looks each hour at what I worked on, as noted by Goldfish on my Mac, and suggests up to three to-dos, such as something I promised in an email. Nothing joins the list until I press Add.' },
      { title: 'Music beside it', text: 'The left side shows what is playing on Spotify on any of my devices, as a record sliding out of its sleeve.' },
      { title: 'On the desktop', text: 'It installs as a Mac app and can shrink to a desktop widget with the first four to-dos, stay on top of other windows, alert me when a deadline passes and show a badge on its icon.' },
      { title: 'Colours', text: 'Six colour tones, Lilac, Signal, Atelier, Moss, Harbour and Claret, each in bright and dark mode.' },
    ],
    note: 'The to-dos in these screenshots are examples.',
    images: [
      { src: '/nook/list.jpg', width: 1440, height: 900, caption: 'The full screen: the song playing on the left, and to-dos on the right with what to start first on top', after: 'summary' },
      { src: '/nook/edit.jpg', width: 1440, height: 900, caption: 'Changing a to-do: its day, time, how hard it is and whether it matters', after: 'Start first, not due first' },
      { src: '/nook/tones.jpg', width: 1440, height: 900, caption: 'Settings and the six colour tones, here Atelier', after: 'Colours' },
      { src: '/nook/dark.jpg', width: 1440, height: 900, caption: 'Harbour in dark mode', after: 'Colours' },
    ],
  },
];

export const life: Project[] = [
  {
    name: 'Music & Improvisation', type: 'Piano · Jazz · Composition', facts: 'Piano · Jazz · Composition', origami: 'music',
    description: 'Classical piano, self-taught jazz, guitar and clarinet, and composing since I was 14.',
    summary: [
      'I grew up playing classical piano and passed ABRSM Grade 8 with distinction at the age of 11. I have been composing since I was 14, taught myself jazz at 18, and along the way picked up guitar and clarinet on my own.',
      'What I love most about jazz is the unbounded creativity and freedom that improvisation gives me. I believe the interplay between structure and creative freedom is where the most interesting innovations emerge. Some of my happiest memories are of making music and putting on live shows with friends.',
    ],
    musicTaste: { genres: ['R&B / Retro Soul', 'Jazz', 'Funk'], band: 'Snarky Puppy' },
  },
  {
    name: 'Sports', type: 'Tennis · Skiing · Hiking · Triathlon', facts: 'Tennis · Skiing · Hiking · Triathlon', origami: 'sports',
    description: 'Tennis, skiing, hiking and triathlon, and what they teach me.',
    summary: [
      'Tennis, skiing, hiking and triathlon are some of my favourite pursuits, and tennis and piano remain my two favourite ways to unwind.',
      'Tennis, in particular, has taught me how to overcome setbacks, think strategically and hold my ground with confidence, whether facing a strong opponent or a challenging argument.',
    ],
  },
  {
    name: 'Coffee', type: 'Barista · Bean collector', facts: 'Barista · Bean collector', origami: 'coffee',
    description: 'A barista collecting beans from around the world, over 50 varieties so far.',
    summary: [
      'I’m a barista myself and love discovering and collecting coffee beans from around the world, having tried over 50 varieties so far.',
      'One day, I’d love to open my own Bauhaus-inspired coffee lounge, bringing together speciality coffee, mathematical design, warm modernism and jazz.',
    ],
  },
];
