import React, { useContext } from 'react';
import { DataContext } from '../../../context/DataContext';
import Card from '../../../components/common/Card';
import Icon from '../../../components/Icon';
import { MtmCase } from '../../../types';

const MtmDashboard: React.FC = () => {
    const { mtmCases } = useContext(DataContext);

    const getStatusBadge = (status: MtmCase['status']) => {
        const styles = {
            'Needs CMR': 'bg-blue-100 text-blue-600',
            'Follow-up Required': 'bg-yellow-100 text-yellow-600',
            'Completed': 'bg-green-100 text-green-600',
        };
        return <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
    };

    return (
        <div className="space-y-4 animate-fade-in-up">
            <div className="flex justify-end">
                <button className="btn btn-primary">
                    <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                    New MTM Case
                </button>
            </div>
            <Card className="p-0">
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Patient Name</th>
                                <th className="text-center">Status</th>
                                <th>Next Review Date</th>
                                <th>Last Intervention</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {mtmCases.map(mtmCase => (
                                <tr key={mtmCase.id}>
                                    <td className="font-semibold">{mtmCase.customerName}</td>
                                    <td className="text-center">{getStatusBadge(mtmCase.status)}</td>
                                    <td>{new Date(mtmCase.nextReviewDate).toLocaleDateString()}</td>
                                    <td>{mtmCase.lastInterventionDate ? new Date(mtmCase.lastInterventionDate).toLocaleDateString() : 'N/A'}</td>
                                    <td>
                                        <div className="flex justify-center items-center">
                                            <button className="btn btn-ghost !text-sm">Manage Case</button>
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

export default MtmDashboard;