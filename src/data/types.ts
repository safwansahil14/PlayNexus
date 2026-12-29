export type Platform =
  | 'PC'
  | 'Android'
  | 'iOS'
  | 'PlayStation'
  | 'Xbox'
  | 'Nintendo Switch'
  | 'macOS';

export type PricingStatus = 'FREE' | 'PAID' | 'FREE TO PLAY';

export interface StoreLink {
  platform: Platform;
  label: string;
  url: string;
}

export interface SystemRequirements {
  minimum?: string[];
  recommended?: string[];
}

export interface Game {
  slug: string;
  name: string;
  developer: string;
  publisher: string;
  genres: string[];
  platforms: Platform[];
  shortDescription: string;
  description: string;
  gameplay?: string;
  cover: string;
  banner: string;
  screenshots: string[];
  trailerUrl?: string;
  releaseDate?: string;
  pricing: PricingStatus;
  price?: string;
  rating?: number;
  popularity: number;
  featured?: boolean;
  trending?: boolean;
  systemRequirements?: SystemRequirements;
  storeLinks: StoreLink[];
  currencySlugs?: string[];
  releaseDateVerified?: boolean;
}

export interface CurrencyPack {
  amount: string;
  price: string;
  bonus?: string;
}

export interface GameCurrency {
  slug: string;
  gameSlug: string;
  gameName: string;
  currencyName: string;
  icon: string;
  packs: CurrencyPack[];
  platforms: Platform[];
  purchaseUrl: string;
  purchaseStore: string;
  priceNote?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
}
