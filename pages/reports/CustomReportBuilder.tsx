import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import { GoogleGenAI } from '@google/genai';
import { Page, Product } from '../../types';
import Card from '../../components/common/Card';
import PageHeader from '../../components/common/PageHeader';
import Icon from '../../components/Icon';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../utils/formatting';
import { useNotification } from '../../context/NotificationContext';

type FieldType = 'dimension' | 'metric';
type Aggregation = 'sum' | 'count' | 'average';
type Field = { id: string; name: string; type: FieldType; aggregation?: Aggregation };
type DataSource = 'sales';

const AVAILABLE_FIELDS: Record<DataSource, { dimensions: Field[], metrics: Field[] }> = {
  sales: {
    dimensions: [
      { id: 'customerName', name: 'Customer Name', type: 'dimension' },
      { id: 'soldBy', name: 'Sold By', type: 'dimension' },
      { id: 'paymentMethod', name: 'Payment Method', type: 'dimension' },
      { id: 'month', name: 'Month', type: 'dimension' },
      { id: 'year', name: 'Year', type: 'dimension' },
      { id: 'productName', name: 'Product Name', type: 'dimension' },
      { id: 'productCategory', name: 'Product Category', type: 'dimension' },
    ],
    metrics: [
      { id: 'amount', name: 'Total Revenue', type: 'metric', aggregation: 'sum' },
      { id: 'profit', name: 'Total Profit', type: 'metric', aggregation: 'sum' },
      { id: 'quantity', name: 'Units Sold', type: 'metric', aggregation: 'sum' },
      { id: 'salesCount', name: 'Number of Sales', type: 'metric', aggregation: 'count' },
    ],
  },
};

const DraggableItem: React.FC<{ field: Field, onDragStart: (e: React.DragEvent, field: Field) => void }> = ({ field, onDragStart }) => (
    <div 
        draggable
        onDragStart={(e) => onDragStart(e, field)}
        className="flex items-center gap-2 p-2 bg-subtle rounded-md cursor-move hover:bg-border transition-colors"
    >
        <Icon className="w-4 h-4 text-text-secondary">{field.type === 'dimension' ? 'T' : '#'}</Icon>
        <span className="text-sm font-medium">{field.name}</span>
    </div>
);

const DropZone: React.FC<{ title: string, items: Field[], onDrop: (e: React.DragEvent) => void, onRemove: (id: string) => void }> = ({ title, items, onDrop, onRemove }) => {
    const [isOver, setIsOver] = useState(false);
    return (
        <div 
            onDrop={onDrop}
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={() => setIsOver(true)}
            onDragLeave={() => setIsOver(false)}
            className={`p-4 border-2 border-dashed rounded-lg transition-colors ${isOver ? 'border-primary bg-primary/10' : 'border-border'}`}
        >
            <h3 className="text-sm font-semibold text-text-secondary mb-2">{title}</h3>
            <div className="space-y-2 min-h-[40px]">
                {items.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-1.5 bg-primary/10 text-primary rounded-md text-sm font-semibold">
                        <span>{item.name}</span>
                        <button onClick={() => onRemove(item.id)} className="p-0.5 rounded-full hover:bg-primary/20">
                            <Icon className="w-3 h-3">x</Icon>
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const CustomReportBuilder: React.FC = () => {
    const { sales, products } = useContext(DataContext);
    const { settings } = useSettings();
    const { mode } = useTheme();
    const { addNotification } = useNotification();

    const [dataSource, setDataSource] = useState<DataSource>('sales');
    const [rows, setRows] = useState<Field[]>([]);
    const [columns, setColumns] = useState<Field[]>([]);
    const [values, setValues] = useState<Field[]>([]);
    
    const [reportData, setReportData] = useState<{ headers: string[], data: any[] } | null>(null);
    const [aiInsight, setAiInsight] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isAiLoading, setIsAiLoading] = useState(false);

    const productMap = useMemo(() => {
        const map = new Map<string, Product>();
        products.forEach(p => map.set(p.id, p));
        return map;
    }, [products]);

    const handleDrop = (zone: 'rows' | 'columns' | 'values') => (e: React.DragEvent) => {
        e.preventDefault();
        const field = JSON.parse(e.dataTransfer.getData('application/json')) as Field;
        const setters = { rows: setRows, columns: setColumns, values: setValues };
        
        // Prevent duplicates in the same zone
        setters[zone](prev => prev.some(f => f.id === field.id) ? prev : [...prev, field]);
    };
    
    const removeFromZone = (zone: 'rows' | 'columns' | 'values', id: string) => {
        const setters = { rows: setRows, columns: setColumns, values: setValues };
        setters[zone](prev => prev.filter(f => f.id !== id));
    };

    const handleGenerateReport = () => {
        setIsGenerating(true);
        setReportData(null);
        setAiInsight(null);

        // Simulate processing delay
        setTimeout(() => {
            if (values.length === 0 || rows.length === 0) {
                addNotification('Please select at least one "Row" and one "Value" field.', 'warning');
                setIsGenerating(false);
                return;
            }
            if (columns.length > 1) {
                addNotification('Currently, only one "Column" field is supported.', 'warning');
                setIsGenerating(false);
                return;
            }

            const flatData = sales.flatMap(sale => 
                sale.products.map(p => {
                    const product = productMap.get(p.medicineId);
                    return {
                        ...sale,
                        productName: p.medicineName,
                        productCategory: product?.category || 'N/A',
                        quantity: p.quantity,
                        lineAmount: p.unitPrice * p.quantity,
                        lineProfit: (p.unitPrice - p.unitCost) * p.quantity,
                        month: new Date(sale.date).toLocaleString('default', { month: 'short', year: 'numeric' }),
                        year: new Date(sale.date).getFullYear().toString()
                    }
                })
            );
            
            const grouped = new Map<string, any>();
            flatData.forEach(item => {
                const rowKey = rows.map(r => item[r.id as keyof typeof item]).join(' | ');
                if (!grouped.has(rowKey)) {
                    grouped.set(rowKey, { ...rows.reduce((acc, r) => ({...acc, [r.id]: item[r.id as keyof typeof item]}), {}) });
                }
                const entry = grouped.get(rowKey)!;
                const colKey = columns.length > 0 ? item[columns[0].id as keyof typeof item] : 'Total';
                
                values.forEach(v => {
                    const key = `${colKey}_${v.id}`;
                    if (v.id === 'salesCount') {
                        entry[key] = (entry[key] || new Set()).add(item.invoiceId);
                    } else {
                        entry[key] = (entry[key] || 0) + (item[v.id as keyof typeof item] || 0);
                    }
                });
            });

            const allColumnValues = columns.length > 0 
                ? [...new Set(flatData.map(item => item[columns[0].id as keyof typeof item]))].sort() 
                : ['Total'];

            const headers = [
                ...rows.map(r => r.name),
                ...allColumnValues.flatMap(colVal => values.map(v => `${colVal} (${v.name})`))
            ];

            const data = Array.from(grouped.values()).map(row => {
                const newRow = {...row};
                allColumnValues.forEach(colVal => {
                    values.forEach(v => {
                        const key = `${colVal}_${v.id}`;
                        if (v.id === 'salesCount') {
                            newRow[key] = newRow[key] instanceof Set ? newRow[key].size : 0;
                        }
                    });
                });
                return newRow;
            });
            
            setReportData({ headers, data });
            setIsGenerating(false);
        }, 500);
    };

    const handleGetAIInsights = async () => {
        if (!reportData) return;
        setIsAiLoading(true);
        setAiInsight(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const reportAsString = [
                reportData.headers.join(','),
                ...reportData.data.map(row => reportData.headers.map(h => row[h] || 0).join(','))
            ].join('\n');
            
            const prompt = `Here is a report I generated. Please provide a brief summary of the key insights, trends, or outliers. Format your response with markdown bullet points.\n\nReport Data:\n${reportAsString}`;

            const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
            setAiInsight(response.text);

        } catch (e) {
            console.error("AI Insight Error:", e);
            addNotification('Failed to get AI insights.', 'error');
        } finally {
            setIsAiLoading(false);
        }
    };
    
    const exportToCsv = () => {
        if (!reportData) return;
        const csvContent = [
            reportData.headers.join(','),
            ...reportData.data.map(row => reportData.headers.map(h => `"${(row[h.replace(/ /g, '_')] || '').toString().replace(/"/g, '""')}"`).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `custom-report-${new Date().toISOString()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            <PageHeader title="Custom Report Builder" description="Drag and drop fields to build your own report." />
            
            <div className="grid grid-cols-12 gap-6 flex-grow mt-4">
                {/* Fields Panel */}
                <div className="col-span-12 lg:col-span-2">
                    <Card className="h-full">
                        <select className="form-select mb-4" value={dataSource} onChange={e => setDataSource(e.target.value as DataSource)}>
                            <option value="sales">Sales Data</option>
                        </select>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-semibold text-text-secondary mb-2">Dimensions</h3>
                                <div className="space-y-2">{AVAILABLE_FIELDS[dataSource].dimensions.map(f => <DraggableItem key={f.id} field={f} onDragStart={(e, field) => e.dataTransfer.setData('application/json', JSON.stringify(field))} />)}</div>
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-text-secondary mb-2">Metrics</h3>
                                <div className="space-y-2">{AVAILABLE_FIELDS[dataSource].metrics.map(f => <DraggableItem key={f.id} field={f} onDragStart={(e, field) => e.dataTransfer.setData('application/json', JSON.stringify(field))} />)}</div>
                            </div>
                        </div>
                    </Card>
                </div>
                
                {/* Builder & Results */}
                <div className="col-span-12 lg:col-span-10 flex flex-col gap-6">
                    <Card className="flex-shrink-0">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <DropZone title="Rows" items={rows} onDrop={handleDrop('rows')} onRemove={(id) => removeFromZone('rows', id)} />
                            <DropZone title="Columns" items={columns} onDrop={handleDrop('columns')} onRemove={(id) => removeFromZone('columns', id)} />
                            <DropZone title="Values" items={values} onDrop={handleDrop('values')} onRemove={(id) => removeFromZone('values', id)} />
                        </div>
                        <div className="mt-4 text-right">
                            <button onClick={handleGenerateReport} disabled={isGenerating} className="btn btn-primary">
                                {isGenerating ? 'Generating...' : 'Generate Report'}
                            </button>
                        </div>
                    </Card>
                    
                    <Card className="flex-grow overflow-auto p-4">
                        {reportData ? (
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-xl font-semibold">Report Results</h2>
                                    <div>
                                        <button onClick={handleGetAIInsights} disabled={isAiLoading} className="btn btn-secondary mr-2">{isAiLoading ? 'Analyzing...' : 'Get AI Insights'}</button>
                                        <button onClick={exportToCsv} className="btn btn-secondary">Export CSV</button>
                                    </div>
                                </div>
                                {aiInsight && <div className="p-4 bg-primary/5 rounded-lg prose prose-sm max-w-none" dangerouslySetInnerHTML={{__html: aiInsight}}></div>}
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm whitespace-nowrap">
                                        <thead><tr>{reportData.headers.map(h => <th key={h} className="p-2 border-b-2 border-border">{h}</th>)}</tr></thead>
                                        <tbody>
                                            {reportData.data.map((row, i) => <tr key={i} className="border-b border-border">
                                                {Object.values(row).map((val, j) => <td key={j} className="p-2">{typeof val === 'number' ? val.toLocaleString() : String(val)}</td>)}
                                            </tr>)}
                                        </tbody>
                                    </table>
                                </div>
                                 <div className="h-80 mt-4">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={reportData.data}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey={rows[0]?.id} tick={{fontSize: 12}} />
                                            <YAxis tick={{fontSize: 12}} />
                                            <Tooltip formatter={(value: number) => typeof value === 'number' ? value.toLocaleString() : value} />
                                            <Legend />
                                            {columns.length === 0 && values.map((v, i) => <Bar key={v.id} dataKey={values[0].id} fill={`hsl(var(--primary-hue), 70%, ${60 - i*10}%)`} name={v.name} />)}
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center p-10 text-text-secondary">Drag fields and click "Generate Report" to see your data.</div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default CustomReportBuilder;
