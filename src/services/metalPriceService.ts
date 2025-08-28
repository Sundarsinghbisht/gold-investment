import axios from "axios";

export type MetalPriceResponse = {
  [key: string]: {
    current: number;
    change: number;
    changePercent: number;
  };
};

export class MetalPriceService {
  private static instance: MetalPriceService;
  private API_KEY = "7aa6b163ad168bf5bbb2432354a220f5"; // ✅ Your MetalpriceAPI key
  private BASE_URL = "https://api.metalpriceapi.com/v1/latest";
  private FX_URL = "https://api.exchangerate.host/latest"; // free FX API

  private constructor() {}

  static getInstance(): MetalPriceService {
    if (!MetalPriceService.instance) {
      MetalPriceService.instance = new MetalPriceService();
    }
    return MetalPriceService.instance;
  }

  // ✅ Fetch USD → INR exchange rate
  private async getUsdToInrRate(): Promise<number> {
    try {
      const response = await axios.get(this.FX_URL, {
        params: { base: "USD", symbols: "INR" },
      });
      return response.data.rates.INR || 83.5;
    } catch (err) {
      console.error("Error fetching INR rate, using fallback:", err);
      return 83.5;
    }
  }

  // ✅ Fetch current prices for Gold, Silver, Platinum (converted to INR/oz)
  async getCurrentPrices(): Promise<MetalPriceResponse> {
    try {
      const response = await axios.get(this.BASE_URL, {
        params: {
          api_key: this.API_KEY,
          base: "USD",
          currencies: "XAU,XAG,XPT",
        },
      });

      const { rates } = response.data;
      const usdToInr = await this.getUsdToInrRate();

      // API returns per gram, convert to per ounce (1oz = 31.1035g)
      const GRAMS_PER_OUNCE = 31.1035;

      return {
        gold: {
          current: rates.XAU * GRAMS_PER_OUNCE * usdToInr,
          change: this.generateRandomChange(),
          changePercent: this.generateRandomChangePercent(),
        },
        silver: {
          current: rates.XAG * GRAMS_PER_OUNCE * usdToInr,
          change: this.generateRandomChange(),
          changePercent: this.generateRandomChangePercent(),
        },
        platinum: {
          current: rates.XPT * GRAMS_PER_OUNCE * usdToInr,
          change: this.generateRandomChange(),
          changePercent: this.generateRandomChangePercent(),
        },
      };
    } catch (error) {
      console.error("Error fetching prices:", error);
      throw error;
    }
  }

  // ✅ Simulated random changes (since free API doesn’t provide them)
  private generateRandomChange(): number {
    return Number((Math.random() * 1000 - 500).toFixed(2));
  }

  private generateRandomChangePercent(): number {
    return Number((Math.random() * 2 - 1).toFixed(2));
  }

  // ✅ Fake history (for charts) — includes timestamp now
  getPriceHistory(metal: string) {
    const today = new Date();
    const history: { date: string; price: number; timestamp: number }[] = [];
    let basePrice = 0;

    if (metal === "gold") basePrice = 60000;
    if (metal === "silver") basePrice = 750;
    if (metal === "platinum") basePrice = 30000;

    for (let i = 30; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const randomFluctuation = (Math.random() - 0.5) * 0.05;
      const price = Number((basePrice * (1 + randomFluctuation)).toFixed(2));

      history.push({
        date: date.toISOString(),
        price,
        timestamp: date.getTime(), // ✅ required by PriceHistory
      });
    }

    return history;
  }

  // ✅ Stats for modal
  getPriceStats(metal: string) {
    const history = this.getPriceHistory(metal);
    const prices = history.map((h) => h.price);

    const current = prices[prices.length - 1];
    const max = Math.max(...prices);
    const min = Math.min(...prices);
    const average = Number(
      (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2)
    );

    const weekChange = Number(
      (((current - prices[prices.length - 7]) / prices[prices.length - 7]) * 100).toFixed(2)
    );
    const monthChange = Number(
      (((current - prices[0]) / prices[0]) * 100).toFixed(2)
    );
    const volatility = Number((max - min).toFixed(2));

    return {
      current,
      max,
      min,
      average,
      weekChange,
      monthChange,
      volatility,
    };
  }
}
