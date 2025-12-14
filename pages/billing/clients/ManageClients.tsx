import React, { useContext } from 'react';
import { DataContext } from '../../../context/DataContext';
import Card from '../../../components/common/Card';
import PageHeader from '../../../components/common/PageHeader';
import { useLocalization } from '../../../context/LocalizationContext';
import Icon from '../../../components/Icon';

const ManageClients: React.FC = () => {
    const { institutionalClients } = useContext(DataContext);
    const { t } = useLocalization();

    return (
        <div className="space-y-4 animate-fade-in-up">
            <div className="flex justify-end">
                <button className="btn btn-primary">
                    <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                    {t('new_client')}
                </button>
            </div>
            <Card className="p-0">
                <div className="overflow-x-auto">
                    <table>
                        <thead>
                            <tr>
                                <th>Client Name</th>
                                <th>Contact Person</th>
                                <th>Contact Email</th>
                                <th>Phone</th>
                                <th>Payment Terms</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {institutionalClients.map(client => (
                                <tr key={client.id}>
                                    <td className="font-semibold">{client.name}</td>
                                    <td>{client.contactPerson}</td>
                                    <td>{client.contactEmail}</td>
                                    <td>{client.phone}</td>
                                    <td>{client.paymentTerms}</td>
                                    <td>
                                        <div className="flex justify-center items-center">
                                            <button className="btn btn-ghost !text-sm">View</button>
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

export default ManageClients;