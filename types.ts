
export interface ProductData {
  name: string;
  category: string;
  description: string;
  suggestedPrice: string;
  images: string[];
}

export interface UserProfile {
  name: string;
  email: string;
  shopName: string;
  brandLogo?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface AnalysisResult {
  simple: string;
  professional: string;
  seo: string;
  competitors: GroundingSource[];
  priceRange: string;
}

export enum AppScreen {
  SPLASH = 'splash',
  LANGUAGE = 'language',
  LOGIN = 'login',
  SIGNUP = 'signup',
  DASHBOARD = 'dashboard',
  SETTINGS = 'settings'
}
