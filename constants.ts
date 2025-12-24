
import { Investor, InvestmentStage } from './types';

export const MOCK_INVESTORS: Investor[] = [
  {
    id: '1',
    name: 'Sequoia Capital',
    logo: 'https://logo.clearbit.com/sequoiacap.com',
    stage: InvestmentStage.GROWTH,
    chequeSize: '$5M - $50M',
    portfolio: ['Apple', 'Airbnb', 'Stripe'],
    niches: ['Fintech', 'Marketplaces', 'Enterprise SaaS'],
    email: 'founders@sequoia.com',
    website: 'https://www.sequoiacap.com',
    linkedin: 'https://www.linkedin.com/company/sequoia-capital',
    location: [37.4419, -122.143],
    description: 'We help the daring build legendary companies.'
  },
  {
    id: '2',
    name: 'Andreessen Horowitz',
    logo: 'https://logo.clearbit.com/a16z.com',
    stage: InvestmentStage.SERIES_A,
    chequeSize: '$1M - $20M',
    portfolio: ['Coinbase', 'Facebook', 'Slack'],
    niches: ['Crypto', 'AI', 'Gaming', 'Consumer Tech'],
    email: 'dealflow@a16z.com',
    website: 'https://a16z.com',
    linkedin: 'https://www.linkedin.com/company/a16z',
    location: [37.4475, -122.1691],
    description: 'Software is eating the world. We are here to help it digest.'
  },
  {
    id: '3',
    name: 'Y Combinator',
    logo: 'https://logo.clearbit.com/ycombinator.com',
    stage: InvestmentStage.SEED,
    chequeSize: '$500K',
    portfolio: ['Dropbox', 'Reddit', 'Instacart'],
    niches: ['Early Stage', 'Generalist', 'Hard Tech'],
    email: 'apply@ycombinator.com',
    website: 'https://www.ycombinator.com',
    linkedin: 'https://www.linkedin.com/company/y-combinator',
    location: [37.391, -122.083],
    description: 'The world\'s most powerful startup incubator.'
  },
  {
    id: 'in-1',
    name: 'Peak XV Partners',
    logo: 'https://logo.clearbit.com/peakxv.com',
    stage: InvestmentStage.GROWTH,
    chequeSize: '$2M - $100M',
    portfolio: ['Zomato', 'Byju\'s', 'Unacademy'],
    niches: ['Consumer Internet', 'EdTech', 'Fintech'],
    email: 'hello@peakxv.com',
    website: 'https://www.peakxv.com',
    linkedin: 'https://www.linkedin.com/company/peak-xv-partners',
    location: [12.9279, 77.6271],
    description: 'Leading venture capital firm focused on India and SE Asia.'
  },
  {
    id: 'in-2',
    name: 'Accel India',
    logo: 'https://logo.clearbit.com/accel.com',
    stage: InvestmentStage.SERIES_A,
    chequeSize: '$1M - $25M',
    portfolio: ['Flipkart', 'Swiggy', 'Freshworks'],
    niches: ['SaaS', 'B2B', 'Consumer'],
    email: 'india@accel.com',
    website: 'https://www.accel.com',
    linkedin: 'https://www.linkedin.com/company/accel-vc',
    location: [12.9345, 77.6101],
    description: 'Early and growth-stage venture capital firm.'
  },
  {
    id: 'in-3',
    name: 'Kalaari Capital',
    logo: 'https://logo.clearbit.com/kalaari.com',
    stage: InvestmentStage.SEED,
    chequeSize: '$500K - $5M',
    portfolio: ['Myntra', 'Snapdeal', 'Dream11'],
    niches: ['HealthTech', 'AgriTech', 'DeepTech'],
    email: 'info@kalaari.com',
    website: 'https://www.kalaari.com',
    linkedin: 'https://www.linkedin.com/company/kalaari-capital',
    location: [12.9141, 77.6412],
    description: 'Early-stage technology focused venture capital firm.'
  },
  {
    id: 'in-4',
    name: 'Blume Ventures',
    logo: 'https://logo.clearbit.com/blume.vc',
    stage: InvestmentStage.SEED,
    chequeSize: '$250K - $3M',
    portfolio: ['Unacademy', 'GreyOrange', 'Dunzo'],
    niches: ['CleanTech', 'Mobility', 'Enterprise'],
    email: 'pitch@blume.vc',
    website: 'https://blume.vc',
    linkedin: 'https://www.linkedin.com/company/blume-ventures',
    location: [19.0176, 72.8561],
    description: 'Indias leading early-stage venture fund.'
  },
  {
    id: 'in-5',
    name: 'Matrix Partners India',
    logo: 'https://logo.clearbit.com/matrixpartnersindia.com',
    stage: InvestmentStage.SERIES_A,
    chequeSize: '$1M - $15M',
    portfolio: ['Ola', 'Razorpay', 'Dailyhunt'],
    niches: ['Fintech', 'Consumer', 'Travel'],
    email: 'info@matrixpartnersindia.com',
    website: 'https://www.matrixpartnersindia.com',
    linkedin: 'https://www.linkedin.com/company/matrix-partners-india',
    location: [19.0748, 72.8856],
    description: 'Partnership with founders across sectors.'
  }
];

export const generateNearbyInvestors = (lat: number, lng: number): Investor[] => {
  const nearbySeedNames = ['Spark Capital', 'Origin Ventures', 'Nova Fund', 'Zenith Partners'];
  const nearbyGrowthNames = ['Horizon Growth', 'Vista Equity', 'Summit Peaks'];
  const nichePool = ['AI/ML', 'SaaS', 'Fintech', 'ClimateTech', 'HealthTech', 'Web3', 'PropTech', 'DevTools'];
  
  return [...nearbySeedNames, ...nearbyGrowthNames].map((name, i) => {
    const latOffset = (Math.random() - 0.5) * 0.1;
    const lngOffset = (Math.random() - 0.5) * 0.1;
    const stage = i < nearbySeedNames.length ? InvestmentStage.SEED : InvestmentStage.GROWTH;
    
    // Pick 2 random niches for variety
    const niches = [
      nichePool[Math.floor(Math.random() * nichePool.length)],
      nichePool[Math.floor(Math.random() * (nichePool.length - 1))]
    ].filter((v, i, a) => a.indexOf(v) === i);

    return {
      id: `nearby-${i}`,
      name,
      logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=128`,
      stage,
      chequeSize: stage === InvestmentStage.SEED ? '$100K - $1M' : '$10M - $50M',
      portfolio: ['Stealth Co', 'NextGen AI', 'Quantum Flow'],
      niches,
      email: `contact@${name.toLowerCase().replace(' ', '')}.com`,
      website: `https://www.google.com/search?q=${encodeURIComponent(name)}`,
      linkedin: 'https://linkedin.com',
      location: [lat + latOffset, lng + lngOffset],
      description: 'A premium local partner for fast-growing ventures.'
    };
  });
};

export const STAGE_COLORS = {
  [InvestmentStage.SEED]: '#22c55e',
  [InvestmentStage.SERIES_A]: '#3b82f6',
  [InvestmentStage.GROWTH]: '#a855f7'
};
