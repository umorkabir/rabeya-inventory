import React, { useState, useEffect, useContext, useRef } from 'react';
import { DataContext } from '../../context/DataContext';
import { Page } from '../../types';
import Icon from '../Icon';

type SearchResultItem = {
  type: 'Medicine';
  id: string; // variationId
  medicineId: string; // parent medicine id
  name: string;
  details: string;
} | {
  type: 'Customer';
  id: string;
  name: string;
  details: string;
} | {
  type: 'Sale';
  id: string; // sale id
  name: string; // invoiceId
  details: string;
};

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  setCurrentPage: (page: Page) => void;
  onSelectMedicine: (medicineId: string) => void;
  onSelectCustomer: (customerId: string) => void;
}

const useDebounce = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, setCurrentPage, onSelectMedicine, onSelectCustomer }) => {
    const { products, customers, sales } = useContext(DataContext);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResultItem[]>([]);
    const modalRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const debouncedQuery = useDebounce(query, 250);

    useEffect(() => {
        if (isOpen) {
            setQuery(''); // Reset query when opening
            setTimeout(() => inputRef.current?.focus(), 100); // Delay focus for transition
        }
    }, [isOpen]);
    
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    useEffect(() => {
        if (debouncedQuery.length < 2) {
            setResults([]);
            return;
        }

        const lowerQuery = debouncedQuery.toLowerCase();
        
        const medicineResults: SearchResultItem[] = [];
        products.forEach(p => {
            const match = (text: string) => text.toLowerCase().includes(lowerQuery);
            if (match(p.name) || match(p.brand)) {
                p.variations.forEach(v => {
                    if (!medicineResults.some(res => res.id === v.id)) {
                        medicineResults.push({ type: 'Medicine', id: v.id, medicineId: p.id, name: `${p.name} (${v.name})`, details: `SKU: ${v.sku}` });
                    }
                });
            } else {
                p.variations.forEach(v => {
                    if (match(v.name) || match(v.sku)) {
                        if (!medicineResults.some(res => res.id === v.id)) {
                            medicineResults.push({ type: 'Medicine', id: v.id, medicineId: p.id, name: `${p.name} (${v.name})`, details: `SKU: ${v.sku}` });
                        }
                    }
                });
            }
        });

        const customerResults: SearchResultItem[] = customers
            .filter(c => c.name.toLowerCase().includes(lowerQuery) || c.phone.includes(lowerQuery) || c.email.toLowerCase().includes(lowerQuery))
            .map(c => ({ type: 'Customer', id: c.id, name: c.name, details: c.phone }));

        const salesResults: SearchResultItem[] = sales
            .filter(s => s.invoiceId.toLowerCase().includes(lowerQuery))
            .map(s => ({ type: 'Sale', id: s.id, name: `Invoice ${s.invoiceId}`, details: `Customer: ${s.customerName}` }));

        setResults([...medicineResults, ...customerResults, ...salesResults].slice(0, 15));
    }, [debouncedQuery, products, customers, sales]);

    const handleSelect = (item: SearchResultItem) => {
        if (item.type === 'Medicine') {
            onSelectMedicine(item.medicineId);
        } else if (item.type === 'Customer') {
            onSelectCustomer(item.id);
        } else if (item.type === 'Sale') {
            setCurrentPage('sales_all');
        }
        onClose();
    };
    
    const groupedResults = results.reduce((acc, item) => {
        (acc[item.type] = acc[item.type] || []).push(item);
        return acc;
    }, {} as Record<SearchResultItem['type'], SearchResultItem[]>);

    const resultIcons: Record<SearchResultItem['type'], React.ReactNode> = {
        Medicine: <Icon className="w-5 h-5 text-slate-500 dark:text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M5.5 16a3.5 3.5 0 01-.369-6.98 4 4 0 117.753-1.977A4.5 4.5 0 1113.5 16h-8z" /></svg></Icon>,
        Customer: <Icon className="w-5 h-5 text-slate-500 dark:text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.095a1.23 1.23 0 00.41-1.412A9.957 9.957 0 0010 12c-2.31 0-4.438.784-6.131 2.095z" /></svg></Icon>,
        Sale: <Icon className="w-5 h-5 text-slate-500 dark:text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M3.5 2A1.5 1.5 0 002 3.5v1.256a.75.75 0 00.75.75h.504a.75.75 0 00.75-.75V3.5A1.5 1.5 0 003.5 2zM3.5 6A1.5 1.5 0 002 7.5v1.256a.75.75 0 00.75.75h.504a.75.75 0 00.75-.75V7.5A1.5 1.5 0 003.5 6zM3.5 10A1.5 1.5 0 002 11.5v1.256a.75.75 0 00.75.75h.504a.75.75 0 00.75-.75v-1.256A1.5 1.5 0 003.5 10zM7 2.25a.75.75 0 000 1.5h9.5a.75.75 0 000-1.5H7zM7 6.75a.75.75 0 000 1.5h9.5a.75.75 0 000-1.5H7zM7 11.25a.75.75 0 000 1.5h9.5a.75.75 0 000-1.5H7z" /></svg></Icon>
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex justify-center pt-20" onClick={onClose} aria-modal="true">
            <div ref={modalRef} onClick={e => e.stopPropagation()} className="card bg-card w-full max-w-2xl h-fit max-h-[80vh] shadow-2xl flex flex-col overflow-hidden border border-main animate-fade-in-up">
                <div className="flex items-center gap-2 p-4 border-b border-main">
                    <Icon className="w-5 h-5 text-secondary"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" /></svg></Icon>
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for medicines, customers, sales..."
                        className="w-full bg-transparent focus:outline-none text-lg placeholder:text-secondary"
                    />
                </div>
                <div className="flex-1 overflow-y-auto">
                    {results.length > 0 ? (
                        Object.entries(groupedResults).map(([type, items]) => (
                            <div key={type} className="py-2">
                                <h3 className="px-4 pt-2 pb-1 text-xs font-semibold text-secondary uppercase">{type}s</h3>
                                <ul>
                                    {(items as SearchResultItem[]).map(item => (
                                        <li key={item.id + item.type}>
                                            <button onClick={() => handleSelect(item)} className="w-full text-left px-4 py-2.5 flex items-center gap-4 hover:bg-subtle">
                                                <div className="bg-subtle p-2 rounded-lg" style={{borderRadius: 'var(--radius)'}}>{resultIcons[item.type]}</div>
                                                <div>
                                                    <p className="font-semibold text-sm text-primary">{item.name}</p>
                                                    <p className="text-xs text-secondary">{item.details}</p>
                                                </div>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))
                    ) : (
                        <div className="p-16 text-center text-secondary">
                            {debouncedQuery.length > 1 ? `No results for "${query}"` : "Search for medicines, customers by name or phone, or sales by invoice ID."}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SearchModal;