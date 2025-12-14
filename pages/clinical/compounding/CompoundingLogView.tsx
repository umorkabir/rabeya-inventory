import React, { useContext } from 'react';
import { DataContext } from '../../../context/DataContext';
import Card from '../../../components/common/Card';
import Icon from '../../../components/Icon';

const CompoundingLogView: React.FC = () => {
    const { compoundedProductLogs } = useContext(DataContext);

    return (
        <div className="space-y-4 animate-fade-in-up">
            <div className="flex justify-end">
                <button className="btn btn-primary">
                    <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                    New Log Entry
                </button>
            </div>
            <Card className="p-0">
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Formula Name</th>
                                <th>Beyond-Use Date</th>
                                <th>Prepared By</th>
                                <th>Verified By</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {compoundedProductLogs.map(log => (
                                <tr key={log.id}>
                                    <td className="text-sm">{new Date(log.date).toLocaleString()}</td>
                                    <td className="font-semibold">{log.formulaName}</td>
                                    <td className="text-sm">{new Date(log.beyondUseDate).toLocaleDateString()}</td>
                                    <td>{log.preparedBy}</td>
                                    <td>{log.verifiedBy}</td>
                                    <td>
                                        <div className="flex justify-center items-center">
                                            <button className="btn btn-ghost !text-sm">View Details</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default CompoundingLogView;