import React, { useState, useContext } from 'react';
import { GoogleGenAI } from "@google/genai";
import { DataContext } from '../../context/DataContext';
import { AIQuickAddItem, AIParsedSaleItem } from '../../types';
import Icon from '../Icon';
import { useNotification } from '../../context/NotificationContext';

interface AIQuickAddProps {
  productCatalog: AIQuickAddItem[];
}

const AIQuickAdd: React.FC<AIQuickAddProps> = ({ productCatalog }) => {
    const { addMultipleToCart } = useContext(DataContext);
    const { addNotification } = useNotification();
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleParseAndAdd = async () => {
        if (!input.trim()) return;
        setIsLoading(true);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const systemInstruction = `You are a pharmacy Point of Sale (POS) assistant. Your task is to parse a user's text input and convert it into a structured list of items to add to a shopping cart. You will be given a catalog of available products with their SKU and name. The user's input might be informal (e.g., "2 tylenol 50 caplets and 1 zyrtec"). You must identify the product and the quantity. Match the user's text to the closest product name in the catalog. Respond ONLY with a valid JSON array of objects, where each object has "sku" (string) and "quantity" (number). If a product is not found, omit it. Do not include any other text or formatting. Here is the available product catalog: ${JSON.stringify(productCatalog)}`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: input,
                config: {
                    systemInstruction,
                    responseMimeType: 'application/json',
                }
            });

            const itemsToAdd = JSON.parse(response.text) as AIParsedSaleItem[];
            
            if (itemsToAdd.length > 0) {
                const result = addMultipleToCart(itemsToAdd);
                addNotification(`${result.addedCount} item(s) added to cart via AI. ${result.notFoundCount > 0 ? `${result.notFoundCount} items not found.` : ''}`, 'success');
                setInput('');
            } else {
                addNotification('AI could not identify any products from your text.', 'warning');
            }

        } catch (error) {
            console.error("AI Quick Add Error:", error);
            addNotification("Error processing AI request. Please try again.", 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative">
            <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.572L16.5 21.75l-.398-1.178a3.375 3.375 0 00-2.456-2.456L12.5 18l1.178-.398a3.375 3.375 0 002.456-2.456L16.5 14.25l.398 1.178a3.375 3.375 0 002.456 2.456L20.25 18l-1.178.398a3.375 3.375 0 00-2.456 2.456z" /></svg>
            </Icon>
            <input 
                type="text" 
                placeholder="AI Quick Add: e.g., '2 tylenol 50 caplets and 1 zyrtec'" 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleParseAndAdd()}
                className="form-input pl-10 pr-20 !py-2.5"
                disabled={isLoading}
            />
            <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
                 <button onClick={handleParseAndAdd} className="btn btn-primary !py-1.5" disabled={isLoading || !input.trim()}>
                    {isLoading ? (
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"></path></svg>
                    ) : (
                        "Add"
                    )}
                 </button>
            </div>
        </div>
    );
};

export default AIQuickAdd;