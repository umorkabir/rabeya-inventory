import React, { useContext, useState } from 'react';
import { DataContext } from '../../../context/DataContext';
import Card from '../../../components/common/Card';
import Icon from '../../../components/Icon';
import InterventionCreateModal from './InterventionCreateModal';

const InterventionsLogView: React.FC = () => {
    const { clinicalInterventions } = useContext(DataContext);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    return (
        <>
            <div className="space-y-4 animate-fade-in-up">
                <div className="flex justify-end">
                    <button onClick={() => setIsCreateModalOpen(true)} className="btn btn-primary">
                        <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                        Log New Intervention
                    </button>
                </div>
                <Card className="p-0">
                    <div className="overflow-x-auto">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Patient</th>
                                    <th>Problem Identified</th>
                                    <th>Action Taken</th>
                                    <th>Outcome</th>
                                    <th>Pharmacist</th>
                                </tr>
                            </thead>
                            <tbody>
                                {clinicalInterventions.map(log => (
                                    <tr key={log.id}>
                                        <td className="text-sm">{new Date(log.date).toLocaleString()}</td>
                                        <td className="font-semibold">{log.customerName}</td>
                                        <td className="text-sm max-w-xs truncate">{log.problem}</td>
                                        <td className="text-sm max-w-xs truncate">{log.actionTaken}</td>
                                        <td className="text-sm max-w-xs truncate">{log.outcome}</td>
                                        <td>{log.pharmacistName}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
            <InterventionCreateModal 
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
        </>
    );
};

export default InterventionsLogView;