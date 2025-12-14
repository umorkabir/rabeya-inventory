import React, { useContext } from 'react';
import Card from '../../components/common/Card';
import { DataContext } from '../../context/DataContext';

const CsLogView: React.FC = () => {
    const { controlledSubstanceLog } = useContext(DataContext);
    
    // In a real app, you would add more filtering options here
    
    return (
        <Card className="p-0 animate-fade-in-up">
            <div className="overflow-x-auto">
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
                        {controlledSubstanceLog.map(log => (
                            <tr key={log.id} className={log.quantityChange < 0 ? 'bg-red-50/20' : 'bg-green-50/20'}>
                                <td className="text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                                <td>
                                    <p className="font-medium">{log.productName}</p>
                                    <p className="text-xs text-text-secondary">{log.variationName}</p>
                                </td>
                                <td>{log.transactionType}</td>
                                <td className={`text-center font-bold text-lg ${log.quantityChange < 0 ? 'text-danger' : 'text-accent'}`}>{log.quantityChange}</td>
                                <td className="text-center">{log.stockAfter}</td>
                                <td className="text-xs font-mono">{log.referenceId}</td>
                                <td>{log.userName}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

export default CsLogView;