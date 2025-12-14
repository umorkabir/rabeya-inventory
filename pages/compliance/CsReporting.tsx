import React, { useContext, useState, useMemo } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import { useLocalization } from '../../context/LocalizationContext';
import Icon from '../../components/Icon';
import { ControlledSubstanceLogEntry } from '../../types';

const CsReporting: React.FC = () => {
    const { controlledSubstanceLog } = useContext(DataContext);
    const { t } = useLocalization();
    const [dateRange, setDateRange] = useState({ 
        from: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0], 
        to: new Date().toISOString().split('T')[0] 
    });
    const [reportData, setReportData] = useState<ControlledSubstanceLogEntry[] | null>(null);
    
    const handleGenerate = () => {
        const fromDate = new Date(dateRange.from); fromDate.setHours(0,0,0,0);
        const toDate = new Date(dateRange.to); toDate.setHours(23,59,59,999);
        
        const data = controlledSubstanceLog.filter(log => {
            const logDate = new Date(log.timestamp);
            return logDate >= fromDate && logDate <= toDate;
        }).sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        
        setReportData(data);
    };

    return (
        <div className="space-y-4 animate-fade-in-up">
            <Card>
                <h2 className="text-xl font-semibold mb-2">{t('generate_report')}</h2>
                <p className="text-sm text-text-secondary mb-4">Generate a printable report of all controlled substance transactions for a specific period.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label className="text-sm font-medium">From Date</label>
                        <input type="date" value={dateRange.from} onChange={e => setDateRange(p => ({...p, from: e.target.value}))} className="form-input" />
                    </div>
                    <div>
                        <label className="text-sm font-medium">To Date</label>
                        <input type="date" value={dateRange.to} onChange={e => setDateRange(p => ({...p, to: e.target.value}))} className="form-input" />
                    </div>
                    <button onClick={handleGenerate} className="btn btn-primary">
                        {t('generate_report')}
                    </button>
                </div>
            </Card>

            {reportData && (
                 <Card className="p-0">
                    <div className="p-4 border-b border-border flex justify-between items-center">
                        <h3 className="font-semibold">Report for {dateRange.from} to {dateRange.to}</h3>
                        <button onClick={() => window.print()} className="btn btn-secondary !text-sm no-print">
                            <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.74.14 1.086.284V5.25A2.25 2.25 0 0013.75 3h-7.5A2.25 2.25 0 004 5.25v10.5A2.25 2.25 0 006.25 18h7.5a2.25 2.25 0 002.25-2.25v-1.932a4.501 4.501 0 01-1.25-.821V16.25a.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75h.5c.414 0 .75.336.75.75v3.552c.377.046.74.14 1.086.284V2.75zM16 8a4 4 0 11-8 0 4 4 0 018 0zm-1.22 3.22a.75.75 0 00-1.06 0L12 12.94l-1.72-1.72a.75.75 0 00-1.06 1.06l2.25 2.25c.3.3.78.3.1.06 0l2.25-2.25a.75.75 0 000-1.06z" clipRule="evenodd" /></svg></Icon>
                            Print Report
                        </button>
                    </div>
                    <div className="overflow-x-auto print-area">
                        <table>
                            <thead>
                                <tr>
                                    <th>Timestamp</th>
                                    <th>Product</th>
                                    <th>Transaction</th>
                                    <th className="text-center">Change</th>
                                    <th className="text-center">Stock After</th>
                                    <th>Reference</th>
                                    <th>User</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.map(log => (
                                    <tr key={log.id}>
                                        <td className="text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td>{log.productName}</td>
                                        <td>{log.transactionType}</td>
                                        <td className="text-center font-medium">{log.quantityChange}</td>
                                        <td className="text-center">{log.stockAfter}</td>
                                        <td className="text-xs font-mono">{log.referenceId}</td>
                                        <td>{log.userName}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                 </Card>
            )}
        </div>
    );
};

export default CsReporting;