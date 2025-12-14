import React, { useContext, useState } from 'react';
import { DataContext } from '../../../context/DataContext';
import Card from '../../../components/common/Card';
import Icon from '../../../components/Icon';
import FormulaCreateModal from './FormulaCreateModal';

const ManageFormulas: React.FC = () => {
    const { compoundingFormulas } = useContext(DataContext);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    return (
        <>
            <div className="space-y-4 animate-fade-in-up">
                <div className="flex justify-end">
                    <button onClick={() => setIsCreateModalOpen(true)} className="btn btn-primary">
                        <Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                        New Formula
                    </button>
                </div>
                <Card className="p-0">
                    <div className="overflow-x-auto">
                        <table>
                            <thead>
                                <tr>
                                    <th>Formula Name</th>
                                    <th>Ingredients</th>
                                    <th className="text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {compoundingFormulas.map(formula => (
                                    <tr key={formula.id}>
                                        <td className="font-semibold">{formula.name}</td>
                                        <td>{formula.ingredients.map(ing => `${ing.name} ${ing.quantity}${ing.unit}`).join(', ')}</td>
                                        <td>
                                            <div className="flex justify-center items-center">
                                                <button className="btn btn-ghost !text-sm">View/Edit</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>
            <FormulaCreateModal 
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />
        </>
    );
};

export default ManageFormulas;