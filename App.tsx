
import React, { useState, useCallback } from 'react';
import { StockSelector } from './components/StockSelector';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { fetchAnalysis, fetchStockData } from './services/geminiService';
import type { AnalysisReport, ChartData, TechnicalTool, RiskTolerance } from './types';
import { LogoIcon } from './components/icons/LogoIcon';
import { LoadingIcon } from './components/icons/LoadingIcon';

const calculateSMAs = (data: Omit<ChartData, 'sma20' | 'sma50'>[]): ChartData[] => {
  const dataWithSMAs: ChartData[] = data.map(d => ({ ...d, sma20: 0, sma50: 0 }));

  for (let i = 0; i < dataWithSMAs.length; i++) {
    // Calculate 20-day SMA
    if (i >= 19) {
      const sum = dataWithSMAs.slice(i - 19, i + 1).reduce((acc, val) => acc + val.close, 0);
      dataWithSMAs[i].sma20 = sum / 20;
    } else {
      dataWithSMAs[i].sma20 = 0; // Not enough data
    }
    
    // Calculate 50-day SMA
    if (i >= 49) {
      const sum = dataWithSMAs.slice(i - 49, i + 1).reduce((acc, val) => acc + val.close, 0);
      dataWithSMAs[i].sma50 = sum / 50;
    } else {
      dataWithSMAs[i].sma50 = 0; // Not enough data
    }
  }

  return dataWithSMAs;
};


const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisReport, setAnalysisReport] = useState<AnalysisReport | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedStock, setSelectedStock] = useState<string>('');

  const handleAnalyze = useCallback(async (stockTicker: string, tools: TechnicalTool[], riskTolerance: RiskTolerance) => {
    setIsLoading(true);
    setError(null);
    setAnalysisReport(null);
    setChartData([]);
    setSelectedStock(stockTicker.toUpperCase());

    try {
      // Fetch analysis and chart data in parallel for better performance
      const [report, rawChartData] = await Promise.all([
        fetchAnalysis(stockTicker, tools, riskTolerance),
        fetchStockData(stockTicker)
      ]);
      
      const processedChartData = calculateSMAs(rawChartData);
      
      setAnalysisReport(report);
      setChartData(processedChartData);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to retrieve analysis. ${errorMessage} Please try again later.`);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col md:flex-row">
      <aside className="w-full md:w-96 bg-gray-900/80 backdrop-blur-sm border-r border-gray-700/50 p-6 flex-shrink-0">
        <header className="flex items-center space-x-3 mb-8">
          <LogoIcon className="w-10 h-10 text-cyan-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">FinScop AI</h1>
            <p className="text-sm text-gray-400">Agentic Financial Analysis</p>
          </div>
        </header>
        <StockSelector onAnalyze={handleAnalyze} isLoading={isLoading} />
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {isLoading && (
          <div className="flex flex-col items-center justify-center h-full">
            <LoadingIcon className="w-16 h-16 animate-spin text-cyan-400" />
            <p className="mt-4 text-lg text-gray-300">Analyzing {selectedStock}... This may take a moment.</p>
            <p className="text-sm text-gray-500">Our AI agent is evaluating market data and strategies.</p>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-center h-full">
            <div className="bg-red-900/50 border border-red-700 text-red-200 p-6 rounded-lg max-w-lg text-center">
              <h3 className="font-bold text-xl mb-2">Analysis Failed</h3>
              <p>{error}</p>
            </div>
          </div>
        )}
        
        {!isLoading && !error && analysisReport && (
          <AnalysisDashboard 
            report={analysisReport} 
            chartData={chartData} 
            stockTicker={selectedStock}
          />
        )}

        {!isLoading && !error && !analysisReport && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <LogoIcon className="w-24 h-24 text-gray-700" />
            <h2 className="mt-6 text-2xl font-semibold text-gray-400">Welcome to FinScop AI</h2>
            <p className="mt-2 text-gray-500 max-w-md">Enter a stock ticker and select your technical analysis tools to begin your AI-powered investment research.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
