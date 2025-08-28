export interface InvestmentData {
  id: string;
  name: string;
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  marketCap: string;
  description: string;
  image: string;
  features: string[];
  currency: string;
  unit: string;
}

export interface PriceHistory {
  date: string;
  price: number;
  timestamp: number;
}

export interface ApiResponse {
  success: boolean;
  timestamp: number;
  base: string;
  date: string;
  rates: {
    [key: string]: number;
  };
}