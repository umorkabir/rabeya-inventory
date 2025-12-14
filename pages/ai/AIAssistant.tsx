import React, { useState, useContext, useRef, useEffect, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { DataContext } from '../../context/DataContext';
import Card from '../../components/common/Card';
import Icon from '../../components/Icon';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const AIAssistant: React.FC = () => {
  const { products, customers, sales, activeStore } = useContext(DataContext);
  const { settings } = useSettings();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hello! I am Rabeya AI, your pharmacy assistant. How can I help you analyze your data today?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const dataSummary = useMemo(() => {
    if (!activeStore) return 'No active store selected.';

    const allVariationsWithStock = products.flatMap(p => p.variations.map(v => {
        const stock = v.batches.reduce((total, batch) => total + (batch.stockByStore[activeStore.id] || 0), 0);
        return { ...v, stock };
    }));
    
    const totalStock = allVariationsWithStock.reduce((sum: number, v) => sum + v.stock, 0);
    const lowStockItems = allVariationsWithStock.filter(v => v.stock > 0 && v.stock < settings.lowStockThreshold).length;
    const outOfStockItems = allVariationsWithStock.filter(v => v.stock === 0).length;
    const totalCustomers = customers.length;
    const storeSales = sales.filter(s => s.storeId === activeStore.id);
    const totalSalesCount = storeSales.length;
    const totalRevenue = storeSales.reduce((sum: number, s) => sum + s.amount, 0);

    return `
      Current Pharmacy Data Summary (for ${activeStore.name}):
      - Total unique products: ${products.length}
      - Total product variations: ${allVariationsWithStock.length}
      - Total units in stock: ${totalStock}
      - Low stock items: ${lowStockItems} (threshold is ${settings.lowStockThreshold} units)
      - Out of stock items: ${outOfStockItems}
      - Total customers: ${totalCustomers}
      - Total sales transactions: ${totalSalesCount}
      - Total revenue from sales: ${formatCurrency(totalRevenue, settings)}
    `.trim();
  }, [products, customers, sales, activeStore, settings]);

  const handleSendMessage = async (prompt?: string) => {
    const messageContent = prompt || input;
    if (!messageContent.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: messageContent };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Question: ${messageContent}`,
        config: {
            systemInstruction: `You are an expert pharmacy data analyst named "Rabeya AI". Your goal is to help the pharmacy owner understand their business data. Answer questions based on the provided summary. If the question cannot be answered from the summary, say so politely.\n\n${dataSummary}`
        }
      });
      
      const assistantMessage: Message = { role: 'assistant', content: response.text };
      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      console.error("AI Assistant Error:", error);
      const errorMessage: Message = { role: 'assistant', content: "Sorry, I encountered an error. Please try again later." };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const examplePrompts = [
    "How many items are low on stock?",
    "What's my total revenue so far?",
    "Which products are completely out of stock?",
    "Give me a quick overview of my business.",
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Rabeya AI Assistant</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">Ask questions about your pharmacy data.</p>
      </header>
      <Card className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto pr-4 -mr-4 space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.572L16.5 21.75l-.398-1.178a3.375 3.375 0 00-2.456-2.456L12.5 18l1.178-.398a3.375 3.375 0 002.456-2.456L16.5 14.25l.398 1.178a3.375 3.375 0 002.456 2.456L20.25 18l-1.178.398a3.375 3.375 0 00-2.456 2.456z" /></svg></Icon>
                </div>
              )}
              <div className={`p-3 rounded-lg max-w-lg ${msg.role === 'assistant' ? 'bg-slate-100 dark:bg-slate-700' : 'bg-primary text-white'}`}>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.572L16.5 21.75l-.398-1.178a3.375 3.375 0 00-2.456-2.456L12.5 18l1.178-.398a3.375 3.375 0 002.456-2.456L16.5 14.25l.398 1.178a3.375 3.375 0 002.456 2.456L20.25 18l-1.178.398a3.375 3.375 0 00-2.456 2.456z" /></svg></Icon>
              </div>
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-700">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        {messages.length <= 1 && !isLoading && (
            <div className="pt-4 mt-4 border-t dark:border-slate-700">
                <p className="text-sm font-medium text-slate-500 mb-2">Try an example:</p>
                <div className="flex flex-wrap gap-2">
                    {examplePrompts.map((prompt, i) => (
                        <button key={i} onClick={() => handleSendMessage(prompt)} className="px-3 py-1.5 text-sm bg-slate-100 dark:bg-slate-700 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600">
                            {prompt}
                        </button>
                    ))}
                </div>
            </div>
        )}

        <div className="mt-4 pt-4 border-t dark:border-slate-700">
          <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600"
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !input.trim()} className="p-2 bg-primary text-white rounded-lg disabled:bg-slate-400">
              <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M3.105 6.105a.75.75 0 01.954-.236l5.25 2.5a.75.75 0 010 1.262l-5.25 2.5a.75.75 0 01-1.19-.526V11.332a.75.75 0 01.21-.524l2.06-2.576-2.06-2.576A.75.75 0 013.105 8.668V6.105zM12.105 6.105a.75.75 0 01.954-.236l5.25 2.5a.75.75 0 010 1.262l-5.25 2.5a.75.75 0 01-1.19-.526V11.332a.75.75 0 01.21-.524l2.06-2.576-2.06-2.576A.75.75 0 0112.105 8.668V6.105z" /></svg></Icon>
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default AIAssistant;