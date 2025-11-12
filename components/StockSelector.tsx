
import React, { useState } from 'react';
import type { TechnicalTool, RiskTolerance } from '../types';

interface StockSelectorProps {
  onAnalyze: (stockTicker: string, tools: TechnicalTool[], riskTolerance: RiskTolerance) => void;
  isLoading: boolean;
}

const availableTools: TechnicalTool[] = [
  'Candlestick Patterns',
  'Trendlines',
  'Support & Resistance',
  'Moving Averages (SMA, EMA)',
  'Bollinger Bands',
  'MACD',
  'RSI',
  'ADX'
];

const riskOptions: { value: RiskTolerance, label: string, description: string }[] = [
    { value: 'Conservative', label: 'Conservative', description: 'Prioritizes capital preservation with lower potential returns.' },
    { value: 'Moderate', label: 'Moderate', description: 'Balances risk and return for steady growth.' },
    { value: 'Aggressive', label: 'Aggressive', description: 'Seeks higher returns, accepting greater volatility.' },
];

export const StockSelector: React.FC<StockSelectorProps> = ({ onAnalyze, isLoading }) => {
  const [stockTicker, setStockTicker] = useState<string>('');
  const [selectedTools, setSelectedTools] = useState<TechnicalTool[]>(['RSI', 'MACD', 'Moving Averages (SMA, EMA)', 'Support & Resistance', 'Candlestick Patterns', 'Bollinger Bands']);
  const [riskTolerance, setRiskTolerance] = useState<RiskTolerance>('Moderate');
  const [error, setError] = useState<string | null>(null);

  const toggleTool = (tool: TechnicalTool) => {
    setSelectedTools(prev => 
      prev.includes(tool) ? prev.filter(t => t !== tool) : [...prev, tool]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stockTicker.trim() === '') {
      setError('Please enter a stock ticker.');
      return;
    }
    if (selectedTools.length < 3) {
      setError('Please select at least 3 tools for a meaningful analysis.');
      return;
    }
    setError(null);
    onAnalyze(stockTicker, selectedTools, riskTolerance);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="stock-ticker" className="block text-sm font-medium text-gray-300 mb-1">
          Stock Ticker
        </label>
        <input
          type="text"
          id="stock-ticker"
          value={stockTicker}
          onChange={(e) => setStockTicker(e.target.value.toUpperCase())}
          placeholder="e.g., AAPL, GOOGL"
          className="w-full bg-gray-800 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
        />
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-300 mb-2">Risk Tolerance</h3>
        <fieldset className="space-y-2">
           {riskOptions.map(option => (
             <label key={option.value} className={`flex items-start p-3 rounded-md cursor-pointer transition-colors ${riskTolerance === option.value ? 'bg-cyan-900/50 border-cyan-700' : 'bg-gray-800/50 border-gray-700'} border`}>
                 <input
                     type="radio"
                     name="risk-tolerance"
                     value={option.value}
                     checked={riskTolerance === option.value}
                     onChange={() => setRiskTolerance(option.value)}
                     className="h-4 w-4 mt-1 text-cyan-500 bg-gray-700 border-gray-500 focus:ring-cyan-600"
                 />
                 <div className="ml-3 text-sm">
                     <span className="font-medium text-gray-200">{option.label}</span>
                     <p className="text-gray-400">{option.description}</p>
                 </div>
             </label>
           ))}
        </fieldset>
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-300 mb-2">Technical Analysis Tools</h3>
        <div className="space-y-2">
          {availableTools.map(tool => (
            <div key={tool} className="flex items-center">
              <input
                id={tool}
                name="tools"
                type="checkbox"
                checked={selectedTools.includes(tool)}
                onChange={() => toggleTool(tool)}
                className="h-4 w-4 rounded border-gray-500 bg-gray-700 text-cyan-500 focus:ring-cyan-600 cursor-pointer"
              />
              <label htmlFor={tool} className="ml-3 block text-sm text-gray-300 cursor-pointer">
                {tool}
              </label>
            </div>
          ))}
        </div>
      </div>
      
      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Analyzing...' : 'Analyze Stock'}
      </button>
    </form>
  );
};
