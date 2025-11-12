
import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import type { AnalysisReport, ChartData } from '../types';

interface AnalysisDashboardProps {
  report: AnalysisReport;
  chartData: ChartData[];
  stockTicker: string;
}

const Chart: React.FC<{ data: ChartData[] }> = ({ data }) => {
    return (
        <div className="h-96 bg-gray-800/50 p-4 rounded-lg">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <defs>
                        <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                    <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 10', 'dataMax + 10']} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1f2937',
                            borderColor: '#4b5563',
                            color: '#e5e7eb',
                        }}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="close" stroke="#10b981" fillOpacity={1} fill="url(#colorClose)" name="Price" />
                    <Area type="monotone" dataKey="sma20" stroke="#f59e0b" fill="transparent" name="20-Day SMA" dot={false} />
                    <Area type="monotone" dataKey="sma50" stroke="#6366f1" fill="transparent" name="50-Day SMA" dot={false} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

const SectionCard: React.FC<{ title: string; children: React.ReactNode; }> = ({ title, children }) => (
    <div className="bg-gray-800/50 rounded-lg p-6">
        <h3 className="text-xl font-bold text-cyan-400 mb-4">{title}</h3>
        {children}
    </div>
);

const PortfolioRecommendation: React.FC<{ recommendation: AnalysisReport['portfolioRecommendation'] }> = ({ recommendation }) => {
    const COLORS = ['#06b6d4', '#6366f1', '#f59e0b', '#10b981', '#ec4899'];

    const chartData = recommendation.assets.map(asset => ({
        name: asset.ticker,
        value: asset.allocation
    }));

    return (
        <SectionCard title="Personalized Portfolio Recommendation">
            <p className="mb-6 text-gray-300">{recommendation.portfolioRationale}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={100}
                                fill="#8884d8"
                                dataKey="value"
                                nameKey="name"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1f2937',
                                    borderColor: '#4b5563',
                                    color: '#e5e7eb',
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="space-y-4">
                    {recommendation.assets.map((asset, index) => (
                        <div key={asset.ticker} className="flex items-start space-x-3">
                            <div className="flex-shrink-0 w-5 h-5 rounded-full mt-1" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                            <div>
                                <h4 className="font-bold text-gray-100">{asset.ticker} - {asset.allocation}%</h4>
                                <p className="text-sm text-gray-400">{asset.rationale}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </SectionCard>
    );
};


export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ report, chartData, stockTicker }) => {
  const { stockOverview, toolBasedAnalysis, combinedAnalysis, entryExitStrategy, conclusion, portfolioRecommendation } = report;

  const getInterpretationColor = (interpretation: string) => {
    switch (interpretation.toLowerCase()) {
      case 'bullish': return 'text-green-400';
      case 'bearish': return 'text-red-400';
      case 'neutral': return 'text-yellow-400';
      case 'reversal': return 'text-blue-400';
      default: return 'text-gray-300';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <header>
        <h2 className="text-4xl font-extrabold text-white">Analysis for {stockTicker}</h2>
        <p className="text-lg text-gray-400 mt-1">AI-Generated Technical Insights & Strategy</p>
      </header>

      <Chart data={chartData} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <SectionCard title="Stock Overview">
          <div className="space-y-4 text-gray-300">
            <div>
              <h4 className="font-semibold text-gray-100">Sector Background</h4>
              <p>{stockOverview.sectorBackground}</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-100">Recent Price Trend Summary (3-6 Months)</h4>
              <p>{stockOverview.priceTrendSummary}</p>
            </div>
          </div>
        </SectionCard>
        
        <SectionCard title="Combined Analysis & Signal Convergence">
          <div className="space-y-4 text-gray-300">
            <div>
              <h4 className="font-semibold text-gray-100">Signal Convergence</h4>
              <p>{combinedAnalysis.signalConvergence}</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-100">Confirmation Points</h4>
              <p>{combinedAnalysis.confirmationPoints}</p>
            </div>
             <div>
              <h4 className="font-semibold text-gray-100">Potential Trend</h4>
              <p>{combinedAnalysis.potentialTrend}</p>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Tool-Based Analysis">
        <div className="space-y-6">
          {toolBasedAnalysis.map((tool, index) => (
            <div key={index} className="border-b border-gray-700 pb-4 last:border-b-0 last:pb-0">
              <div className="flex justify-between items-baseline">
                <h4 className="font-semibold text-gray-100">{tool.toolName}</h4>
                <span className={`font-bold text-sm px-2 py-1 rounded-full bg-gray-700/50 ${getInterpretationColor(tool.interpretation)}`}>
                  {tool.interpretation}
                </span>
              </div>
              <p className="mt-2 text-gray-300">{tool.justification}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Proposed Entry & Exit Strategy">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-gray-300">
            <div className="bg-green-900/40 p-4 rounded-md">
                <h4 className="font-semibold text-green-300">Entry Point</h4>
                <p className="text-lg font-mono">{entryExitStrategy.entryPoint}</p>
            </div>
            <div className="bg-red-900/40 p-4 rounded-md">
                <h4 className="font-semibold text-red-300">Stop-Loss</h4>
                <p className="text-lg font-mono">{entryExitStrategy.stopLoss}</p>
            </div>
            <div className="bg-blue-900/40 p-4 rounded-md">
                <h4 className="font-semibold text-blue-300">Take-Profit</h4>
                <p className="text-lg font-mono">{entryExitStrategy.takeProfit}</p>
            </div>
        </div>
        <div className="mt-6 space-y-4 text-gray-300">
            <div>
                <h4 className="font-semibold text-gray-100">Rationale</h4>
                <p>{entryExitStrategy.rationale}</p>
            </div>
             <div>
                <h4 className="font-semibold text-gray-100">Risk Mitigation</h4>
                <p>{entryExitStrategy.riskMitigation}</p>
            </div>
        </div>
      </SectionCard>
      
      <SectionCard title="Conclusion & Strategic Outlook">
        <div className="space-y-4 text-gray-300">
            <div>
                <h4 className="font-semibold text-gray-100">Summary</h4>
                <p>{conclusion.summary}</p>
            </div>
             <div>
                <h4 className="font-semibold text-gray-100">Strategic Outlook</h4>
                <p>{conclusion.strategicOutlook}</p>
            </div>
        </div>
      </SectionCard>

      {portfolioRecommendation && <PortfolioRecommendation recommendation={portfolioRecommendation} />}
    </div>
  );
};
