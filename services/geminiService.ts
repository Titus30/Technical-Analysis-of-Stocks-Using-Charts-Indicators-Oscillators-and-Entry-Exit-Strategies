
import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisReport, ChartData, TechnicalTool, RiskTolerance } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

const analysisReportSchema = {
  type: Type.OBJECT,
  properties: {
    stockOverview: {
      type: Type.OBJECT,
      properties: {
        sectorBackground: { type: Type.STRING, description: "A brief background of the company's sector." },
        priceTrendSummary: { type: Type.STRING, description: "A summary of the stock's price trend over the last 3-6 months." },
      },
      required: ['sectorBackground', 'priceTrendSummary']
    },
    toolBasedAnalysis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          toolName: { type: Type.STRING, description: "Name of the technical tool used." },
          interpretation: { type: Type.STRING, description: "The interpretation of the signal (Bullish, Bearish, Neutral, or Reversal)." },
          justification: { type: Type.STRING, description: "Detailed justification for the interpretation based on the tool's signals." },
        },
        required: ['toolName', 'interpretation', 'justification']
      },
    },
    combinedAnalysis: {
      type: Type.OBJECT,
      properties: {
        signalConvergence: { type: Type.STRING, description: "Analysis of how multiple tool signals converge or diverge." },
        confirmationPoints: { type: Type.STRING, description: "Specific points or patterns that strengthen the overall signal." },
        potentialTrend: { type: Type.STRING, description: "The likely future trend (e.g., continuation of uptrend, potential reversal)." },
      },
      required: ['signalConvergence', 'confirmationPoints', 'potentialTrend']
    },
    entryExitStrategy: {
      type: Type.OBJECT,
      properties: {
        entryPoint: { type: Type.STRING, description: "A specific, actionable price or condition for entering a trade." },
        stopLoss: { type: Type.STRING, description: "A specific price level for a stop-loss order to manage risk." },
        takeProfit: { type: Type.STRING, description: "A specific price target for taking profits." },
        rationale: { type: Type.STRING, description: "The rationale behind the proposed strategy, linking back to the analysis." },
        riskMitigation: { type: Type.STRING, description: "Mention of risk mitigation techniques like position sizing or trailing stops." },
      },
       required: ['entryPoint', 'stopLoss', 'takeProfit', 'rationale', 'riskMitigation']
    },
    conclusion: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING, description: "A concise summary of the entire analysis for the company." },
        strategicOutlook: { type: Type.STRING, description: "The strategic outlook, considering both short-term trading opportunities and long-term investment potential." },
      },
      required: ['summary', 'strategicOutlook']
    },
    portfolioRecommendation: {
        type: Type.OBJECT,
        properties: {
            portfolioRationale: { type: Type.STRING, description: "An overall rationale for the portfolio's composition based on the user's risk tolerance." },
            assets: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        ticker: { type: Type.STRING, description: "Stock ticker for the recommended asset." },
                        allocation: { type: Type.NUMBER, description: "The percentage allocation for this asset in the portfolio (e.g., 40 for 40%)." },
                        rationale: { type: Type.STRING, description: "A brief rationale for including this specific asset in the portfolio." },
                    },
                    required: ['ticker', 'allocation', 'rationale']
                }
            }
        },
        required: ['portfolioRationale', 'assets']
    }
  },
  required: ['stockOverview', 'toolBasedAnalysis', 'combinedAnalysis', 'entryExitStrategy', 'conclusion', 'portfolioRecommendation']
};

const chartDataSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      date: { type: Type.STRING, description: "Date in YYYY-MM-DD format." },
      open: { type: Type.NUMBER },
      high: { type: Type.NUMBER },
      low: { type: Type.NUMBER },
      close: { type: Type.NUMBER },
    },
    required: ['date', 'open', 'high', 'low', 'close'],
  },
};

export const fetchStockData = async (stockTicker: string): Promise<Omit<ChartData, 'sma20' | 'sma50'>[]> => {
    const prompt = `
        Provide a JSON array of daily stock price data for the ticker "${stockTicker}" for the last 90 calendar days.
        The data should be based on the real historical performance of this stock to ensure accuracy.
        Each object in the array must contain: date (in "YYYY-MM-DD" format), open, high, low, and close prices.
        Ensure the dates are in chronological order, with the most recent date last.
        Your entire response must be a single JSON array that conforms to the provided schema. Do not include any introductory text, notes, or markdown formatting.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: chartDataSchema,
                temperature: 0.1,
            }
        });
        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);
        
        if (!Array.isArray(parsedData) || parsedData.length === 0) {
          throw new Error("AI model returned empty or invalid chart data.");
        }

        return parsedData;
    } catch (error) {
        console.error(`Error fetching stock data for ${stockTicker}:`, error);
        throw new Error(`Failed to generate chart data for ${stockTicker}.`);
    }
}


export const fetchAnalysis = async (stockTicker: string, tools: TechnicalTool[], riskTolerance: RiskTolerance): Promise<AnalysisReport> => {
  const toolList = tools.join(', ');
  const prompt = `
    Act as an expert financial analyst and portfolio manager providing a technical analysis report for the stock ticker: ${stockTicker}.
    The user's risk tolerance is "${riskTolerance}".
    
    Follow this structure precisely:
    1.  **Stock Overview**: Provide a sector background and a recent price trend summary (3-6 months).
    2.  **Tool-Based Analysis**: For each of the tools (${toolList}), provide a technical interpretation (bullish, bearish, reversal) and justification.
    3.  **Combined Analysis & Signal Convergence**: Analyze how the signals from different tools converge or diverge, identify confirmation points, and mark potential trend reversals or continuations.
    4.  **Entry & Exit Strategy**: Propose a clear, actionable strategy for ${stockTicker} with technical entry points, stop-loss levels, take-profit targets, and a rationale. Mention a risk mitigation technique.
    5.  **Conclusion**: Summarize the analysis for ${stockTicker} and provide a strategic outlook.
    6.  **Portfolio Recommendation**: Based on the analysis of ${stockTicker} and the user's risk tolerance of "${riskTolerance}", suggest a diversified portfolio of 3-5 stocks (including ${stockTicker}). Provide a percentage allocation for each stock that sums to 100, a brief rationale for its inclusion, and an overall rationale for the portfolio composition.

    Your entire response must be a JSON object that conforms to the provided schema. Do not include any introductory text or markdown formatting outside of the JSON structure.
  `;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: analysisReportSchema,
            temperature: 0.4,
        }
    });
    const jsonText = response.text.trim();
    const parsedData = JSON.parse(jsonText);
    return parsedData as AnalysisReport;
  } catch (error) {
    console.error("Error fetching or parsing Gemini response:", error);
    throw new Error("Failed to generate analysis from AI model.");
  }
};
