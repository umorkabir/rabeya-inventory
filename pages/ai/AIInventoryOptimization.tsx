import React, { useState, useContext, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import Icon from '../../components/Icon';
import { useNotification } from '../../context/NotificationContext';
import { Product } from '../../types';

type Suggestion = {
    variationId: string;
    productName: string;
    currentReorderPoint: number;
    ninetyDaySales: number;
    recommendedReorderPoint: number;
    reasoning: string;
}

const AIInventoryOptimization: React.FC = () => {
    const { products, sales, updateProduct } = useContext(DataContext);
    const { addNotification } = useNotification();
    const [isLoading, setIsLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const [error, setError] = useState<string | null>(null);

    const productSalesData = useMemo(() => {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        const salesMap = new Map<string, number>();

        sales
            .filter(s => new Date(s.date) >= ninetyDaysAgo)
            .flatMap(s => s.products)
            .forEach(p => {
                salesMap.set(p.variationId, (salesMap.get(p.variationId) || 0) + p.quantity);
            });
        
        return products.flatMap(p => 
            p.variations.map(v => ({
                productId: p.id,
                variationId: v.id,
                productName: `${p.name} (${v.name})`,
                currentReorderPoint: v.reorderPoint,
                ninetyDaySales: salesMap.get(v.id) || 0
            }))
        );
    }, [products, sales]);

    const handleAnalyze = async () => {
        setIsLoading(true);
        setError(null);
        setSuggestions([]);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const systemInstruction = `You are an expert pharmacy inventory management AI. Your task is to recommend an optimized reorder point for each product variation based on its sales velocity over the last 90 days. A good reorder point should prevent stockouts but avoid overstocking. A simple rule of thumb could be 'average daily sales * lead time + safety stock', but use your judgment. Assume a lead time of 7 days and a desired safety stock of 14 days of sales. The default reorder point is 10. Provide your output ONLY as a valid JSON array of objects with keys: "variationId", "productName", "currentReorderPoint", "ninetyDaySales", "recommendedReorderPoint", "reasoning". Do not include any other text or formatting.`;

            const prompt = JSON.stringify(productSalesData);
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
                config: {
                    systemInstruction: systemInstruction,
                    responseMimeType: 'application/json'
                }
            });

            const parsedSuggestions = JSON.parse(response.text);
            setSuggestions(parsedSuggestions);

        } catch (e) {
            console.error("AI Analysis Error:", e);
            setError("Failed to get suggestions from AI. Please check the console for more details.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const applySuggestion = (suggestion: Suggestion) => {
        const productToUpdate = products.find(p => p.variations.some(v => v.id === suggestion.variationId));
        if (productToUpdate) {
            const updatedVariations = productToUpdate.variations.map(v => 
                v.id === suggestion.variationId ? { ...v, reorderPoint: suggestion.recommendedReorderPoint } : v
            );
            const updatedProduct: Product = { ...productToUpdate, variations: updatedVariations };
            updateProduct(updatedProduct);
            addNotification(`Reorder point for ${suggestion.productName} updated to ${suggestion.recommendedReorderPoint}.`, 'success');
            setSuggestions(prev => prev.filter(s => s.variationId !== suggestion.variationId));
        } else {
            addNotification(`Could not find product to update for ${suggestion.productName}.`, 'error');
        }
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">AI Inventory Optimizer</h1>
                <p className="mt-1 text-slate-600 dark:text-slate-400">Let Gemini analyze your sales data to suggest smarter reorder points.</p>
            </header>
            
            <Card>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-slate-600 dark:text-slate-400">Analyzes the last 90 days of sales to recommend new reorder points for your products.</p>
                    <button onClick={handleAnalyze} disabled={isLoading} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary/90 disabled:bg-slate-400">
                        {isLoading ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        ) : (
                            <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.572L16.5 21.75l-.398-1.178a3.375 3.375 0 00-2.456-2.456L12.5 18l1.178-.398a3.375 3.375 0 002.456-2.456L16.5 14.25l.398 1.178a3.375 3.375 0 002.456 2.456L20.25 18l-1.178.398a3.375 3.375 0 00-2.456 2.456z" /></svg></Icon>
                        )}
                        <span>{isLoading ? 'Analyzing...' : 'Analyze Inventory'}</span>
                    </button>
                </div>
            </Card>
            
            {error && <Card><p className="text-danger-600 dark:text-danger-400">{error}</p></Card>}

            {suggestions.length > 0 && <Card className="p-0">
                 <div className="p-4 border-b dark:border-slate-700">
                    <h2 className="text-xl font-semibold">AI Recommendations</h2>
                 </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
                            <tr>
                                <th className="p-4 font-semibold text-sm uppercase">Product</th>
                                <th className="p-4 font-semibold text-sm uppercase text-center">90-Day Sales</th>
                                <th className="p-4 font-semibold text-sm uppercase text-center">Current R.P.</th>
                                <th className="p-4 font-semibold text-sm uppercase text-center">AI Recommended R.P.</th>
                                <th className="p-4 font-semibold text-sm uppercase">Reasoning</th>
                                <th className="p-4 font-semibold text-sm uppercase text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {suggestions.map(s => (
                                <tr key={s.variationId} className="border-b dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                                    <td className="p-4 font-medium">{s.productName}</td>
                                    <td className="p-4 text-center font-semibold">{s.ninetyDaySales}</td>
                                    <td className="p-4 text-center">{s.currentReorderPoint}</td>
                                    <td className="p-4 text-center font-bold text-lg text-primary">{s.recommendedReorderPoint}</td>
                                    <td className="p-4 text-sm text-slate-600 dark:text-slate-400 max-w-xs truncate">{s.reasoning}</td>
                                    <td className="p-4 text-center">
                                        <button onClick={() => applySuggestion(s)} className="bg-accent-100 text-accent-800 dark:bg-accent-500/20 dark:text-accent-300 font-semibold py-1 px-3 rounded-full text-sm hover:bg-accent-200 dark:hover:bg-accent-500/40">
                                            Apply
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
            </Card>}
        </div>
    );
};

export default AIInventoryOptimization;