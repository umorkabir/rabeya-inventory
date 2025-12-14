import React, { useContext, useState } from 'react';
import Card from '../../../components/common/Card';
import { DataContext } from '../../../context/DataContext';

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
                : 'bg-subtle text-text-secondary hover:bg-border'
            }`}
        >
            {label}
        </button>
    );

    return (
        <Card className="p-0">
            <div className="p-4 border-b border-border flex items-center gap-4 flex-wrap">
                <input 
                    type="text"
                    placeholder="Search logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-input w-full md:w-64 !py-1.5"
                />
                 <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-text-secondary">Filter:</span>
                    <FilterButton value="create" label="Create" />
                    <FilterButton value="update" label="Update" />
                    <FilterButton value="delete" label="Delete" />
                    <FilterButton value="finalized" label="Sale" />
                 </div>
            </div>
            <div className="overflow-x-auto">
                <table>
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>User</th>
                            <th>Action</th>
                            <th>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.map(log => (
                            <tr key={log.id}>
                                <td className="text-sm text-text-secondary whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                                <td className="font-medium text-text-primary">{log.userName}</td>
                                <td>{log.action}</td>
                                <td className="text-sm text-text-secondary">{log.details}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                    {filteredLogs.length === 0 && (
                    <div className="text-center py-16 text-text-secondary">
                        <p>No log entries found matching your filters.</p>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default AuditLog;
