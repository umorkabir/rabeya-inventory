import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import { User, UserRole } from '../../types';
import Card from '../../components/common/Card';
import Icon from '../../components/Icon';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import UserEditModal from '../../components/system/UserEditModal';

const UserManagement: React.FC = () => {
  const { users, deleteUser, customFieldDefinitions } = useContext(DataContext);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const customColumns = useMemo(() => {
    return customFieldDefinitions.filter(field => field.entity === 'User' && field.showInTable);
  }, [customFieldDefinitions]);

  const handleEditClick = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };
  
  const handleAddClick = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  }

  const handleDeleteClick = (userId: string) => {
    setUserToDelete(userId);
    setIsConfirmOpen(true);
  };
  
  const handleConfirmDelete = () => {
    if (userToDelete) {
      deleteUser(userToDelete);
      setIsConfirmOpen(false);
      setUserToDelete(null);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <header className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">User Management</h1>
              <p className="mt-1 text-text-secondary">Manage user accounts and their roles.</p>
            </div>
            <button onClick={handleAddClick} className="btn btn-primary flex items-center gap-2">
                <Icon className="w-5 h-5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" /></svg></Icon>
                Add New User
            </button>
        </header>

        <Card className="p-0">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  {customColumns.map(col => (
                    <th key={col.id}>{col.label}</th>
                  ))}
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td className="p-3 flex items-center gap-3">
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center">{user.name.charAt(0)}</div>
                      )}
                      <span className="font-medium">{user.name}</span>
                    </td>
                    <td className="p-3 text-sm">{user.email}</td>
                    <td className="p-3">
                        <span className="font-semibold capitalize p-2 rounded-md bg-subtle text-sm">{user.role}</span>
                    </td>
                    {customColumns.map(col => (
                        <td key={col.id} className="p-3 text-sm">
                            {user.customFields?.[col.name] ?? '-'}
                        </td>
                    ))}
                    <td className="p-3 text-center">
                      <div className="flex justify-center items-center space-x-2">
                        <button className="btn btn-ghost !py-1 !px-2" onClick={() => handleEditClick(user)}>Edit</button>
                        {(user.role !== 'admin' && user.role !== 'developer') && (
                          <button onClick={() => handleDeleteClick(user.id)} className="btn btn-ghost !text-danger hover:!bg-danger/10 !py-1 !px-2">Delete</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      <UserEditModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userToEdit={editingUser}
      />
      <ConfirmationDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Move User to Trash"
        message={<p>Are you sure you want to move this user to the trash? Their account will be deactivated but can be restored later.</p>}
        confirmButtonText="Move to Trash"
        confirmButtonClassName="btn-danger"
      />
    </>
  );
};

export default UserManagement;