import React, { useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/common/Card';
import PageHeader from '../../components/common/PageHeader';
import Icon from '../../components/Icon';

const Attendance: React.FC = () => {
    const { attendanceRecords, clockInOut, activeStore } = useContext(DataContext);
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin' || user?.role === 'developer';
    const today = new Date().toISOString().split('T')[0];

    const currentUserRecord = useMemo(() => {
        if (!user) return null;
        return attendanceRecords
            .filter(r => r.userId === user.id && r.date === today)
            .sort((a, b) => new Date(b.clockInTime).getTime() - new Date(a.clockInTime).getTime())[0] || null;
    }, [attendanceRecords, user, today]);

    const isClockedIn = !!(currentUserRecord && !currentUserRecord.clockOutTime);

    const handleClockInOut = () => {
        if (user && activeStore) {
            clockInOut(user.id, user.name, activeStore.id);
        }
    };
    
    const todaysRecords = useMemo(() => {
        return attendanceRecords
            .filter(r => r.date === today)
            .sort((a, b) => new Date(b.clockInTime).getTime() - new Date(a.clockInTime).getTime());
    }, [attendanceRecords, today]);
    
    const formatTime = (isoString?: string) => {
        if (!isoString) return '-';
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    const calculateDuration = (start: string, end?: string) => {
        if (!end) return 'In Progress';
        const durationMs = new Date(end).getTime() - new Date(start).getTime();
        if (durationMs < 0) return 'Invalid';
        const hours = Math.floor(durationMs / 3600000);
        const minutes = Math.floor((durationMs % 3600000) / 60000);
        return `${hours}h ${minutes}m`;
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Staff Attendance" description={`Manage and view clock-in/out records for ${activeStore?.name}.`} />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <Card className="p-6 flex flex-col items-center justify-center">
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 ${isClockedIn ? 'bg-accent/10' : 'bg-subtle'}`}>
                            <Icon className={`w-12 h-12 ${isClockedIn ? 'text-accent' : 'text-text-secondary'}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" /></svg>
                            </Icon>
                        </div>
                        <p className="text-sm text-text-secondary">Your Status</p>
                        <p className={`text-2xl font-bold mt-1 ${isClockedIn ? 'text-accent' : 'text-text-primary'}`}>
                            {isClockedIn ? 'Clocked In' : 'Clocked Out'}
                        </p>
                        {isClockedIn && currentUserRecord && (
                            <p className="text-sm text-text-secondary">Since {formatTime(currentUserRecord.clockInTime)}</p>
                        )}
                        <button 
                            onClick={handleClockInOut} 
                            className={`mt-6 w-full btn ${isClockedIn ? 'btn-danger' : 'btn-primary'}`}
                        >
                            {isClockedIn ? 'Clock Out' : 'Clock In'}
                        </button>
                    </Card>
                </div>
                
                {isAdmin && (
                    <Card className="lg:col-span-2 p-0">
                        <div className="p-4 border-b border-border">
                            <h2 className="text-xl font-semibold">Today's Attendance ({new Date(today).toLocaleDateString()})</h2>
                        </div>
                        <div className="overflow-y-auto max-h-[60vh]">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Staff Member</th>
                                        <th className="text-center">Clock In</th>
                                        <th className="text-center">Clock Out</th>
                                        <th className="text-right">Duration</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {todaysRecords.map(record => (
                                        <tr key={record.id}>
                                            <td>{record.userName}</td>
                                            <td className="text-center">{formatTime(record.clockInTime)}</td>
                                            <td className="text-center">{formatTime(record.clockOutTime)}</td>
                                            <td className="text-right font-medium">{calculateDuration(record.clockInTime, record.clockOutTime)}</td>
                                        </tr>
                                    ))}
                                    {todaysRecords.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="text-center p-8 text-text-secondary">No one has clocked in today yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default Attendance;
