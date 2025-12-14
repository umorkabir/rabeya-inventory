import React, { useContext, useState } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';

const AuditLog: React.FC = () => {
    const { auditLogs } = useContext(DataContext);
    const [searchTerm, setSearchTerm] = useState('');
    const [actionFilter, setActionFilter] = useState<string>('');

    const filteredLogs = auditLogs.filter(log => {
        const lowerSearchTerm = searchTerm.toLowerCase();
        const searchMatch = (
            log.userName.toLowerCase().includes(lowerSearchTerm) ||
            log.action.toLowerCase().includes(lowerSearchTerm) ||
            log.details.toLowerCase().includes(lowerSearchTerm)
        );
        const actionMatch = !actionFilter || log.action.toLowerCase().startsWith(actionFilter);
        return searchMatch && actionMatch;
    }).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const FilterButton: React.FC<{ value: string; label: string }> = ({ value, label }) => (
        <button
            onClick={() => setActionFilter(prev => prev === value ? '' : value)}
            className={`px-3 py-1 text-sm font-medium rounded-full transition-colors ${
                actionFilter === value
                ? 'bg-primary text-white shadow'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="space-y-6">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Audit Log</h1>
                    <p className="mt-1 text-slate-600 dark:text-slate-400">Track important activities within the system.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <input 
                        type="text"
                        placeholder="Search logs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-64 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-sm shadow-sm placeholder-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                </div>
            </header>

            <Card className="p-0">
                <div className="p-4 border-b dark:border-slate-700 flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Filter by action:</span>
                    <FilterButton value="create" label="Create" />
                    <FilterButton value="update" label="Update" />
                    <FilterButton value="delete" label="Delete" />
                    <FilterButton value="finalized" label="Sale" />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b bg-slate-50 dark:bg-slate-900/50 dark:border-slate-800">
                            <tr>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Timestamp</th>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">User</th>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Action</th>
                                <th className="p-4 font-semibold text-sm text-slate-600 dark:text-slate-300 uppercase tracking-wider">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredLogs.map(log => (
                                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20">
                                    <td className="p-4 text-sm text-slate-600 dark:text-slate-400 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                                    <td className="p-4 font-medium text-slate-800 dark:text-slate-300">{log.userName}</td>
                                    <td className="p-4 text-slate-700 dark:text-slate-300">{log.action}</td>
                                    <td className="p-4 text-sm text-slate-500">{log.details}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {filteredLogs.length === 0 && (
                        <div className="text-center py-16 text-slate-500 dark:text-slate-400">
                            <p>No log entries found matching your filters.</p>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default AuditLog;