

import React from 'react';
import Card from './Card';
import Icon from '../Icon';
import { useLocalization } from '../../context/LocalizationContext';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

const SaveStatusIndicator: React.FC<{ status: SaveStatus }> = ({ status }) => {
    const { t } = useLocalization();
    let message = '';
    let color = '';
    let icon = null;
    switch(status) {
        case 'saving':
            message = t('saving');
            color = 'text-text-secondary';
            icon = <svg className="animate-spin h-4 w-4 mr-1.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>;
            break;
        case 'saved':
            message = t('saved');
            color = 'text-accent';
            icon = <Icon className="w-4 h-4 mr-1.5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" /></svg></Icon>;
            break;
        case 'error':
            message = t('error_saving');
            color = 'text-danger';
            icon = <Icon className="w-4 h-4 mr-1.5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" /></svg></Icon>;
            break;
        default:
            return <div className="h-5"></div>; // Placeholder for consistent height
    }
    return <div className={`flex items-center text-sm font-medium transition-opacity duration-300 ${color}`}>{icon}{message}</div>
};


interface ManagementPageLayoutProps {
  title: string;
  description: string;
  formTitle: string;
  formNode: React.ReactNode;
  listTitle: string;
  listNode: React.ReactNode;
  saveStatus: SaveStatus;
  isEditing: boolean;
  onFormSubmit: (e: React.FormEvent) => void;
  onCancelEdit: () => void;
}

const ManagementPageLayout: React.FC<ManagementPageLayoutProps> = ({
  formTitle,
  formNode,
  listTitle,
  listNode,
  saveStatus,
  isEditing,
  onFormSubmit,
  onCancelEdit,
}) => {
  const { t } = useLocalization();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-1 lg:sticky lg:top-8">
          <form onSubmit={onFormSubmit}>
              <Card>
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-semibold">{formTitle}</h2>
                      <SaveStatusIndicator status={saveStatus} />
                  </div>
                  <div className="space-y-4">
                      {formNode}
                  </div>
                  <div className="pt-4 mt-4 border-t border-border space-y-2">
                      <button type="submit" className="btn btn-primary w-full">
                          {isEditing ? t('save_changes') : t('add_new')}
                      </button>
                      {isEditing && (
                          <button type="button" onClick={onCancelEdit} className="btn btn-secondary w-full">
                              {t('cancel_edit')}
                          </button>
                      )}
                  </div>
              </Card>
          </form>
      </div>

      <Card className="lg:col-span-2 p-0">
            <div className="p-6 border-b border-border">
              <h2 className="text-xl font-semibold">{listTitle}</h2>
          </div>
          {listNode}
      </Card>
    </div>
  );
};

export default ManagementPageLayout;