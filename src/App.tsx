import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Wallet, Shield, BarChart3, Users, ArrowRight, Star } from 'lucide-react';
import { MetalPriceService } from './services/metalPriceService';
import { PriceComparisonModal } from './components/PriceComparisonModal';
import type { InvestmentData } from './types/investment';

const investmentData: InvestmentData[] = [
  { id: 'gold', name: 'Gold', symbol: 'XAU', price: 0, change: 0, changePercent: 0, volume: '-', marketCap: '-', description: 'Trusted store of value.', image: '🏆', features: ['Inflation hedge','Diversification'], currency: 'INR', unit: 'oz' },
  { id: 'silver', name: 'Silver', symbol: 'XAG', price: 0, change: 0, changePercent: 0, volume: '-', marketCap: '-', description: 'Industrial and investment metal.', image: '🥈', features: ['Industrial demand','Green tech'], currency: 'INR', unit: 'oz' },
  { id: 'platinum', name: 'Platinum', symbol: 'XPT', price: 0, change: 0, changePercent: 0, volume: '-', marketCap: '-', description: 'Rare with industrial uses.', image: '💎', features: ['Rarity','Jewelry demand'], currency: 'INR', unit: 'oz' }
];

function App() {
  const [selectedMetal, setSelectedMetal] = useState<string | null>(null);
  const [prices, setPrices] = useState(investmentData);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMetalForModal, setSelectedMetalForModal] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const priceService = MetalPriceService.getInstance();

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        setLoading(true);
        const liveData = await priceService.getCurrentPrices();

        setPrices(prev =>
          prev.map(item => {
            const priceData = liveData[item.id as keyof typeof liveData];
            if (priceData) {
              return {
                ...item,
                price: priceData.current,
                change: priceData.change,
                changePercent: priceData.changePercent
              };
            }
            return item;
          })
        );
      } catch (error) {
        console.error('Error fetching live prices:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleInvestClick = (metalId: string) => {
    setSelectedMetalForModal(metalId);
    setModalOpen(true);
  };

  const selectedMetalData = selectedMetalForModal
    ? prices.find(metal => metal.id === selectedMetalForModal)
    : null;

  const priceHistory = selectedMetalForModal ? priceService.getPriceHistory(selectedMetalForModal) : [];
  const priceStats = selectedMetalForModal ? priceService.getPriceStats(selectedMetalForModal) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-2 rounded-lg"><BarChart3 className="h-6 w-6 text-white" /></div>
            <span className="text-xl font-bold text-gray-900">InvestPro</span>
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">Get Started</button>
        </div>
      </header>

      {/* Investment Tiles */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
          {prices.map(metal => (
            <div key={metal.id} className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-4xl">{metal.image}</span>
                  <div>
                    <h3 className="text-lg font-bold">{metal.name}</h3>
                    <p className="text-sm text-gray-500">{metal.symbol}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-gray-900">₹{metal.price.toFixed(2)}</p>
                  <div className={`flex items-center justify-end space-x-1 ${metal.changePercent >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {metal.changePercent >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                    <span className="text-sm">{metal.changePercent}%</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-4">{metal.description}</p>
              <button onClick={() => handleInvestClick(metal.id)} className="w-full bg-blue-600 text-white py-2 rounded-lg flex justify-center items-center space-x-2">
                <Wallet className="h-4 w-4" /> <span>{loading ? 'Loading...' : `Invest in ${metal.name}`}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Price Comparison Modal */}
      {selectedMetalData && (
        <PriceComparisonModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          metalName={selectedMetalData.name}
          metalSymbol={selectedMetalData.symbol}
          currentPrice={selectedMetalData.price}
          priceHistory={priceHistory}
          priceStats={priceStats}
        />
      )}
    </div>
  );
}

export default App;
