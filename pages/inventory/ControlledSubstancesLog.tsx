import React, { useContext, useMemo, useState } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';
import PageHeader from '../../components/common/PageHeader';

const ControlledSubstancesLog: React.FC = () => {
    const { controlledSubstanceLog, products } = useContext(DataContext);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDateFrom, setFilterDateFrom] = useState('');
    const [filterDateTo, setFilterDateTo] = useState('');

    const filteredLog = useMemo(() => {
        return controlledSubstanceLog
            .filter(log => {
                const lowerSearch = searchTerm.toLowerCase();
                if (searchTerm && !log.productName.toLowerCase().includes(lowerSearch) && !log.referenceId.toLowerCase().includes(lowerSearch)) {
                    return false;
                }
                if (filterDateFrom && new Date(log.timestamp) < new Date(filterDateFrom)) {
                    return false;
                }
                if (filterDateTo) {
                    const toDate = new Date(filterDateTo);
                    toDate.setHours(23, 59, 59, 999);
                    if (new Date(log.timestamp) > toDate) return false;
                }
                return true;
            })
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [controlledSubstanceLog, searchTerm, filterDateFrom, filterDateTo]);

    return (
        <div className="space-y-6">
            <PageHeader
                title="Controlled Substances Log"
                description="A compliant digital ledger for all controlled substance movements."
            />
            <Card className="p-0">
                <div className="p-4 border-b border-border grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                        type="text"
                        placeholder="Search by Product or Ref ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="form-input"
                    />
                    <input
                        type="date"
                        value={filterDateFrom}
                        onChange={(e) => setFilterDateFrom(e.target.value)}
                        className="form-input"
                    />
                    <input
                        type="date"
                        value={filterDateTo}
                        onChange={(e) => setFilterDateTo(e.target.value)}
                        className="form-input"
                    />
                </div>
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Timestamp</th>
                                <th>Product</th>
                                <th>Transaction</th>
                                <th className="text-center">Change</th>
                                <th className="text-center">Stock Before</th>
                                <th className="text-center">Stock After</th>
                                <th>Reference</th>
                                <th>User</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLog.map(log => (
                                <tr key={log.id} className={log.quantityChange < 0 ? 'bg-red-50/50 dark:bg-red-900/10' : 'bg-green-50/50 dark:bg-green-900/10'}>
                                    <td className="text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                                    <td>
                                        <p className="font-medium">{log.productName}</p>
                                        <p className="text-xs text-text-secondary">{log.variationName}</p>
                                    </td>
                                    <td>{log.transactionType}</td>
                                    <td className={`text-center font-bold text-lg ${log.quantityChange < 0 ? 'text-danger' : 'text-accent'}`}>{log.quantityChange}</td>
                                    <td className="text-center">{log.stockBefore}</td>
                                    <td className="text-center">{log.stockAfter}</td>
                                    <td className="text-xs font-mono">{log.referenceId}</td>
                                    <td>{log.userName}</td>
                                </tr>
                            ))}
                            {filteredLog.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="text-center p-8 text-text-secondary">No log entries found for the selected filters.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default ControlledSubstancesLog;