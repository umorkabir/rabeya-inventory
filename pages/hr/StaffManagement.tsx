import React from 'react';
import UserManagement from '../system/UserManagement';

const StaffManagement: React.FC = () => {
    // This component wraps the existing UserManagement page for logical grouping under HR.
    return <UserManagement />;
};

export default StaffManagement;