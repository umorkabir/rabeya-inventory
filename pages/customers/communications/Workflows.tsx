import React, { useContext } from 'react';
import { DataContext } from '../../../context/DataContext';
import Card from '../../../components/common/Card';
import { useLocalization } from '../../../context/LocalizationContext';
import { CommunicationWorkflow } from '../../../types';

const WorkflowCard: React.FC<{ workflow: CommunicationWorkflow, onToggle: (id: string) => void }> = ({ workflow, onToggle }) => {
    const { t } = useLocalization();
    return (
        <Card className="p-4">
            <div className="flex justify-between items-start">
                <h3 className="text-lg font-semibold">{t(workflow.name as any)}</h3>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                        type="checkbox" 
                        checked={workflow.isActive} 
                        onChange={() => onToggle(workflow.id)} 
                        className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/50 dark:peer-focus:ring-primary/50 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-primary"></div>
                </label>
            </div>
            <p className="text-sm text-text-secondary mt-2 mb-4 h-16">{t(workflow.description as any)}</p>
            <div className="text-right">
                <button className="btn btn-secondary !text-sm" disabled>Configure</button>
            </div>
        </Card>
    );
}

const Workflows: React.FC = () => {
    const { communicationWorkflows, toggleCommunicationWorkflow } = useContext(DataContext);

    return (
        <div className="animate-fade-in-up grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {communicationWorkflows.map(wf => (
                <WorkflowCard key={wf.id} workflow={wf} onToggle={toggleCommunicationWorkflow} />
            ))}
        </div>
    );
};

export default Workflows;