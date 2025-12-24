
export enum InvestmentStage {
  SEED = 'Seed',
  SERIES_A = 'Series A',
  GROWTH = 'Growth'
}

export interface Investor {
  id: string;
  name: string;
  logo: string;
  stage: InvestmentStage;
  chequeSize: string;
  portfolio: string[];
  niches: string[]; // Specific focus areas like AI, Fintech, etc.
  email: string;
  website: string;
  linkedin: string;
  location: [number, number]; // [lat, lng]
  description: string;
}

export interface SearchFilters {
  query: string;
  stages: InvestmentStage[];
}
