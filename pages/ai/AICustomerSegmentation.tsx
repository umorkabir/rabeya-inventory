import React, { useState, useContext, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import Icon from '../../components/Icon';
import { useNotification } from '../../context/NotificationContext';
import { Customer } from '../../types';

type Segment = {
  segmentName: string;
  description: string;
  customers: {
    id: string;
    name: string;
  }[];
}

const AICustomerSegmentation: React.FC = () => {
    const { customers, sales } = useContext(DataContext);
    const { addNotification } = useNotification();
    const [isLoading, setIsLoading] = useState(false);
    const [segments, setSegments] = useState<Segment[]>([]);
    const [error, setError] = useState<string | null>(null);

    const customerAnalysisData = useMemo(() => {
        return customers.map(c => {
            const customerSales = sales.filter(s => s.customerId === c.id);
            const totalSpent = customerSales.reduce((sum, s) => sum + s.amount, 0);
            const lastPurchase = customerSales.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
            return {
                id: c.id,
                name: c.name,
                joinDate: c.joinDate,
                totalSpent: totalSpent,
                purchaseCount: customerSales.length,
                lastPurchaseDate: lastPurchase?.date,
            }
        });
    }, [customers, sales]);
    
    const handleAnalyze = async () => {
        setIsLoading(true);
        setError(null);
        setSegments([]);
        
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const systemInstruction = `You are a customer relationship management AI for a pharmacy. Your task is to segment customers into meaningful categories based on their purchasing behavior. The categories are: "Top Spenders" (highest total spending), "Frequent Visitors" (high purchase count), "New Customers" (joined recently, few purchases), and "At-Risk Customers" (haven't purchased in a long time, e.g., over 90 days ago). Use today's date as ${new Date().toISOString().split('T')[0]}. Provide the output ONLY as a valid JSON array of objects. Each object should have keys: "segmentName", "description", and "customers" (an array of objects with "id" and "name"). Do not include any other text or formatting.`;
            const prompt = JSON.stringify(customerAnalysisData);

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: { systemInstruction, responseMimeType: 'application/json' }
            });

            const parsedSegments = JSON.parse(response.text);
            setSegments(parsedSegments);

        } catch (e) {
            console.error("AI Segmentation Error:", e);
            setError("Failed to get suggestions from AI. Please check the console for details.");
        } finally {
            setIsLoading(false);
        }
    };

    const segmentIcons: Record<string, React.ReactNode> = {
        "Top Spenders": <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.23a.75.75 0 00-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.134V2.75z" /><path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" /></svg></Icon>,
        "Frequent Visitors": <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.356 2.006 1.5 1.5 0 012.332-1.635 2.5 2.5 0 004.38-1.077l.08-.403.036-.184A.75.75 0 0113.5 10h3a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-1.326a.75.75 0 01-.688-.75zM10 2.5a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75zM8.336 17.209a2.5 2.5 0 00-4.38 1.077l-.08.403-.036.184a.75.75 0 01-1.423-.464l.036-.184.08-.403a5.5 5.5 0 019.356-2.006 1.5 1.5 0 01-2.332 1.635zM10 17.5a.75.75 0 01-.75-.75v-3a.75.75 0 011.5 0v3a.75.75 0 01-.75.75zM2.5 10a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3a.75.75 0 01-.75-.75zM16.5 10a.75.75 0 01.75-.75h.75a.75.75 0 010 1.5h-.75a.75.75 0 01-.75-.75z" clipRule="evenodd" /></svg></Icon>,
        "New Customers": <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M11 5a3 3 0 11-6 0 3 3 0 016 0zM2.615 16.26c-1.056-.99-1.33-2.583-.72-3.834.611-1.252 1.896-2.026 3.42-2.186a10.48 10.48 0 012.37.254c.783.21 1.54.51 2.22.888.68.378 1.303.84 1.854 1.369a.75.75 0 01-1.203.904 7.42 7.42 0 00-2.2-1.295 8.98 8.98 0 00-3.323-.424c-1.12.12-1.99.68-2.392 1.41-.403.73-.263 1.67.433 2.37.695.698 1.706.945 2.68.649.975-.296 1.836-.93 2.493-1.782a.75.75 0 111.255.844c-1.02.94-2.362 1.63-3.818 1.83-1.457.2-2.955-.13-4.162-1.08zM17.75 12.25a.75.75 0 01.75.75v2.25h2.25a.75.75 0 010 1.5H18.5v2.25a.75.75 0 01-1.5 0V16.5h-2.25a.75.75 0 010-1.5H17v-2.25a.75.75 0 01.75-.75z" /></svg></Icon>,
        "At-Risk Customers": <Icon className="w-6 h-6"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" /></svg></Icon>,
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold">AI Customer Segmentation</h1>
                <p className="mt-1 text-slate-600">Automatically group customers into actionable segments.</p>
            </header>
            
            <Card>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-slate-600 dark:text-slate-400">Click to analyze your customer data and generate segments.</p>
                    <button onClick={handleAnalyze} disabled={isLoading} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90 disabled:bg-slate-400">
                        {isLoading ? <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"></path></svg> : <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 3.5a1.5 1.5 0 011.493 1.332l.007.168v.5c0 .414.336.75.75.75h2.5a.75.75 0 01.75.75v2.5a.75.75 0 01-.75.75h-.5a1.5 1.5 0 01-1.5-1.5v-1.75a.75.75 0 00-.75-.75H10V3.5zM4.5 4a.5.5 0 00-.5.5v11a.5.5 0 00.5.5h11a.5.5 0 00.5-.5V9.677a3.501 3.501 0 00-2.439-3.235l-.6-.2a.5.5 0 01-.211-.735l.93-1.24a.5.5 0 00-.393-.807h-1.88a.5.5 0 00-.454.29l-.812 1.623a.5.5 0 01-.894 0L8.21 4.29A.5.5 0 007.756 4h-1.88a.5.5 0 00-.393.807l.93 1.24a.5.5 0 01-.211.735l-.6.2A3.501 3.501 0 004 9.677V4.5z"/></svg></Icon>}
                        <span>{isLoading ? 'Analyzing...' : 'Analyze Customers'}</span>
                    </button>
                </div>
            </Card>

            {error && <Card><p className="text-danger-600">{error}</p></Card>}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {segments.map((segment) => (
                    <Card key={segment.segmentName}>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="text-primary">{segmentIcons[segment.segmentName] || segmentIcons["Frequent Visitors"]}</div>
                            <h3 className="text-lg font-semibold">{segment.segmentName} ({segment.customers.length})</h3>
                        </div>
                        <p className="text-sm text-slate-500 mb-4 h-10">{segment.description}</p>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                            {segment.customers.map(c => (
                                <div key={c.id} className="text-sm p-2 bg-slate-100 dark:bg-slate-700/50 rounded-md">{c.name}</div>
                            ))}
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default AICustomerSegmentation;