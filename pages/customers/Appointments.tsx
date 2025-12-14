import React, { useState, useContext, useMemo } from 'react';
import Card from '../../components/common/Card';
import PageHeader from '../../components/common/PageHeader';
import { DataContext } from '../../context/DataContext';
import { useNotification } from '../../context/NotificationContext';
import { Appointment } from '../../types';
import Icon from '../../components/Icon';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';

const Appointments: React.FC = () => {
    const { customers, users, appointments, addAppointment, updateAppointment, deleteAppointment } = useContext(DataContext);
    const { addNotification } = useNotification();
    
    const getInitialFormState = () => ({
        customerId: customers[0]?.id || '',
        serviceType: 'Consultation',
        date: new Date().toISOString().split('T')[0],
        time: '09:00',
        duration: '30', // in minutes
        pharmacistId: '',
        notes: '',
    });

    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [formState, setFormState] = useState(getInitialFormState());
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [appointmentToDelete, setAppointmentToDelete] = useState<string | null>(null);

    const pharmacists = useMemo(() => {
        return users.filter(u => u.role === 'pharmacist' || u.role === 'admin' || u.role === 'developer');
    }, [users]);
    
    const appointmentsForDay = useMemo(() => {
        return appointments
            .filter(a => a.startTime.startsWith(selectedDate))
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    }, [appointments, selectedDate]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const { customerId, date, time, duration, pharmacistId, serviceType, notes } = formState;

        const customer = customers.find(c => c.id === customerId);
        const pharmacist = pharmacists.find(p => p.id === pharmacistId);
        
        if (!customer) {
            addNotification('Please select a valid customer.', 'error');
            return;
        }

        const startTime = new Date(`${date}T${time}:00`);
        const endTime = new Date(startTime.getTime() + parseInt(duration) * 60000);

        addAppointment({
            customerId,
            customerName: customer.name,
            serviceType,
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
            pharmacistId,
            pharmacistName: pharmacist?.name,
            notes,
        });
        
        addNotification('Appointment booked successfully!', 'success');
        setFormState(getInitialFormState());
    };
    
    const handleUpdateStatus = (appointment: Appointment, status: Appointment['status']) => {
        updateAppointment({ ...appointment, status });
        addNotification(`Appointment status updated to ${status}.`, 'info');
    };
    
    const handleDeleteClick = (id: string) => {
        setAppointmentToDelete(id);
        setIsConfirmOpen(true);
    };

    const handleConfirmDelete = () => {
        if (appointmentToDelete) {
            deleteAppointment(appointmentToDelete);
            addNotification('Appointment deleted.', 'success');
            setIsConfirmOpen(false);
            setAppointmentToDelete(null);
        }
    };

    const getStatusBadge = (status: Appointment['status']) => {
        const styles = {
            Scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200',
            Completed: 'bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-200',
            Cancelled: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
            'No-Show': 'bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-200',
        };
        return <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
    }

    const formatTime = (isoString: string) => new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
        <>
        <div className="space-y-6">
            <PageHeader title="Appointments" description="Schedule and manage customer consultations, vaccinations, and other services." />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <Card className="lg:col-span-1 lg:sticky lg:top-8">
                    <h2 className="text-xl font-semibold mb-4">Book an Appointment</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">Customer</label>
                            <select value={formState.customerId} onChange={e => setFormState(p => ({...p, customerId: e.target.value}))} className="form-select" required>
                                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Service</label>
                            <input type="text" value={formState.serviceType} onChange={e => setFormState(p => ({...p, serviceType: e.target.value}))} className="form-input" required />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="text-sm font-medium">Date</label><input type="date" value={formState.date} onChange={e => setFormState(p => ({...p, date: e.target.value}))} className="form-input" required/></div>
                            <div><label className="text-sm font-medium">Time</label><input type="time" value={formState.time} onChange={e => setFormState(p => ({...p, time: e.target.value}))} className="form-input" required /></div>
                        </div>
                         <div>
                            <label className="text-sm font-medium">Duration</label>
                            <select value={formState.duration} onChange={e => setFormState(p => ({...p, duration: e.target.value}))} className="form-select">
                                <option value="15">15 Minutes</option>
                                <option value="30">30 Minutes</option>
                                <option value="45">45 Minutes</option>
                                <option value="60">1 Hour</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Assign To</label>
                            <select value={formState.pharmacistId} onChange={e => setFormState(p => ({...p, pharmacistId: e.target.value}))} className="form-select">
                                <option value="">Any Available</option>
                                {pharmacists.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Notes</label>
                            <textarea value={formState.notes} onChange={e => setFormState(p => ({...p, notes: e.target.value}))} className="form-textarea" rows={2}></textarea>
                        </div>
                        <button type="submit" className="btn btn-primary w-full">Book Appointment</button>
                    </form>
                </Card>

                <div className="lg:col-span-2 space-y-4">
                    <Card>
                        <label htmlFor="viewDate" className="text-sm font-medium">Viewing Appointments for:</label>
                        <input type="date" id="viewDate" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="form-input mt-1" />
                    </Card>

                    {appointmentsForDay.length > 0 ? (
                        appointmentsForDay.map(appt => (
                            <Card key={appt.id} className="p-4">
                                <div className="flex flex-col sm:flex-row justify-between gap-4">
                                    <div>
                                        <p className="font-bold text-lg">{formatTime(appt.startTime)} - {formatTime(appt.endTime)}</p>
                                        <p className="text-text-secondary">{appt.customerName}</p>
                                        <p className="font-semibold text-primary">{appt.serviceType}</p>
                                        {appt.pharmacistName && <p className="text-xs text-text-secondary">with {appt.pharmacistName}</p>}
                                    </div>
                                    <div className="flex flex-col items-start sm:items-end gap-2">
                                        {getStatusBadge(appt.status)}
                                        <div className="flex items-center gap-2">
                                            <select value={appt.status} onChange={e => handleUpdateStatus(appt, e.target.value as Appointment['status'])} className="form-select !py-1 !text-xs">
                                                <option value="Scheduled">Scheduled</option>
                                                <option value="Completed">Completed</option>
                                                <option value="Cancelled">Cancelled</option>
                                                <option value="No-Show">No-Show</option>
                                            </select>
                                            <button onClick={() => handleDeleteClick(appt.id)} className="btn btn-ghost !text-danger !p-1.5"><Icon className="w-4 h-4"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.58.22-2.365.468a.75.75 0 10.23 1.482l.149-.046.487.487.416.416.357.357.358.357.416.416.487.487.149-.046a.75.75 0 10.23 1.482A41.02 41.02 0 006 12.22v.443A2.75 2.75 0 008.75 15h2.5A2.75 2.75 0 0014 12.663v-.443c.795-.077-1.58-.22-2.365-.468a.75.75 0 10-.23-1.482l-.149.046-.487-.487-.416-.416-.357-.357-.358-.357-.416-.416-.487-.487-.149-.046a.75.75 0 10-.23-1.482A41.02 41.02 0 0014 3.78v-.03A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.67.093 2.5.26V6.44c-.422-.073-.847-.11-1.25-.11s-.828.037-1.25.11V4.26c.83-.167 1.66-.26 2.5-.26z" clipRule="evenodd" /></svg></Icon></button>
                                        </div>
                                    </div>
                                </div>
                                {appt.notes && <p className="text-sm text-text-secondary mt-2 pt-2 border-t border-border">{appt.notes}</p>}
                            </Card>
                        ))
                    ) : (
                        <Card className="text-center p-8 text-text-secondary">
                            No appointments scheduled for this day.
                        </Card>
                    )}
                </div>
            </div>
        </div>

        <ConfirmationDialog
            isOpen={isConfirmOpen}
            onClose={() => setIsConfirmOpen(false)}
            onConfirm={handleConfirmDelete}
            title="Delete Appointment"
            message={<p>Are you sure you want to delete this appointment? This action cannot be undone.</p>}
            type="danger"
        />
        </>
    );
};

export default Appointments;
