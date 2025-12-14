import React, { useState, useContext, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import Icon from '../../components/Icon';
import { useNotification } from '../../context/NotificationContext';

type AnalysisResult = {
  items: string[];
  frequency: number;
  suggestion: string;
}

const AIBasketAnalysis: React.FC = () => {
    const { sales } = useContext(DataContext);
    const { addNotification } = useNotification();
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<AnalysisResult[]>([]);
    const [error, setError] = useState<string | null>(null);

    const transactionData = useMemo(() => {
        return sales.map(s => s.products.map(p => p.medicineName));
    }, [sales]);
    
    const handleAnalyze = async () => {
        setIsLoading(true);
        setError(null);
        setResults([]);
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const systemInstruction = `You are a retail market basket analysis AI for a pharmacy. Your task is to identify pairs or groups of products that are frequently purchased together from a list of transactions. For each significant pairing you find, provide a marketing or product placement suggestion. Provide the output ONLY as a valid JSON array of objects with keys: "items" (an array of product names), "frequency" (a number representing how many times they were bought together), and "suggestion" (a string with your marketing idea). Do not include any other text or formatting. Find at least 3-5 interesting pairs.`;
            const prompt = JSON.stringify(transactionData);

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: { systemInstruction, responseMimeType: 'application/json' }
            });

            const parsedResults = JSON.parse(response.text);
            setResults(parsedResults);

        } catch (e) {
            console.error("AI Basket Analysis Error:", e);
            setError("Failed to get analysis from AI. Please check the console for details.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold">AI Basket Analysis</h1>
                <p className="mt-1 text-slate-600">Discover which products are frequently bought together.</p>
            </header>
            
            <Card>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-slate-600 dark:text-slate-400">Let Gemini analyze your sales to find co-purchase patterns and provide marketing suggestions.</p>
                    <button onClick={handleAnalyze} disabled={isLoading} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90 disabled:bg-slate-400">
                        {isLoading ? <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"></path></svg> : <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.832 2.21a.75.75 0 01.936.936l-1 3a.75.75 0 01-1.436-.472l1-3a.75.75 0 01.5-.464zM12 8a4 4 0 11-8 0 4 4 0 018 0zM5.182 4.148a.75.75 0 01.936-.936l1 3A.75.75 0 116.182 7.648l-1-3zM2.25 11.25a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5a.75.75 0 01.75-.75zM17.75 11.25a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5a.75.75 0 01.75-.75zM14.818 4.148a.75.75 0 01.936.936l-1 3a.75.75 0 11-1.436-.472l1-3zM8.25 15.122a.75.75 0 011.06 0l1.25 1.25a.75.75 0 01-1.06 1.06l-1.25-1.25a.75.75 0 010-1.06z" clipRule="evenodd" /></svg></Icon>}
                        <span>{isLoading ? 'Analyzing...' : 'Analyze Sales Data'}</span>
                    </button>
                </div>
            </Card>

            {error && <Card><p className="text-danger-600">{error}</p></Card>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((result, index) => (
                    <Card key={index}>
                        <div className="flex items-center gap-2 mb-3">
                            {result.items.map((item, i) => (
                                <React.Fragment key={i}>
                                    <span className="font-semibold px-2 py-1 bg-slate-200 dark:bg-slate-700 rounded-md text-sm">{item}</span>
                                    {i < result.items.length - 1 && <span className="text-slate-400">+</span>}
                                </React.Fragment>
                            ))}
                        </div>
                        <p className="text-sm text-slate-500 mb-4">Purchased together <strong className="text-primary">{result.frequency} times</strong>.</p>
                        
                        <div className="p-3 bg-primary/5 dark:bg-primary/10 rounded-lg">
                             <p className="text-sm font-semibold text-primary mb-1">AI Suggestion:</p>
                             <p className="text-sm text-slate-700 dark:text-slate-300">{result.suggestion}</p>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default AIBasketAnalysis;