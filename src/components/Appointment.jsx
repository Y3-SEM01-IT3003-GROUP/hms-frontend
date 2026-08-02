import { useState, useEffect } from 'react';
import axios from 'axios';

const APPOINTMENTS_API_URL = '/api/v1/appointments';

export default function AppointmentManagement() {
    const [appointments, setAppointments] = useState([]);
    const [searchPatient, setSearchPatient] = useState('');

    // Modal States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Form States
    const [newAppointment, setNewAppointment] = useState({
        patientName: '',
        doctorName: '',
        appointmentDate: '',
        appointmentTime: '',
        status: 'Scheduled'
    });

    // Fetch Appointments on mount
    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        try {
            const response = await axios.get(APPOINTMENTS_API_URL);
            const data = Array.isArray(response.data) ? response.data : [];
            setAppointments(data);
        } catch (error) {
            console.error('Error fetching appointments, using fallback mock data:', error);
            // Fallback Mock Data
            const mockData = [
                { id: 201, patientName: 'John Doe', doctorName: 'Dr. Sarah Connor', appointmentDate: '2026-08-05', appointmentTime: '09:30 AM', status: 'Scheduled' },
                { id: 202, patientName: 'Alice Smith', doctorName: 'Dr. Robert Bruce', appointmentDate: '2026-08-01', appointmentTime: '11:00 AM', status: 'Completed' },
                { id: 203, patientName: 'Michael Brown', doctorName: 'Dr. Sarah Connor', appointmentDate: '2026-07-28', appointmentTime: '02:15 PM', status: 'Cancelled' },
                { id: 204, patientName: 'Emma Watson', doctorName: 'Dr. James Wilson', appointmentDate: '2026-08-10', appointmentTime: '10:00 AM', status: 'Scheduled' },
                { id: 205, patientName: 'David Miller', doctorName: 'Dr. Robert Bruce', appointmentDate: '2026-08-02', appointmentTime: '04:00 PM', status: 'Scheduled' }
            ];
            setAppointments(mockData);
        }
    };

    // Filter appointments by patient name or doctor name
    const filteredAppointments = appointments.filter(item =>
        item.patientName.toLowerCase().includes(searchPatient.trim().toLowerCase()) ||
        item.doctorName.toLowerCase().includes(searchPatient.trim().toLowerCase())
    );

    // Handlers
    const handleAddSubmit = async (e) => {
        e.preventDefault();
        const payload = { ...newAppointment };

        try {
            const response = await axios.post(APPOINTMENTS_API_URL, payload);
            setAppointments([...appointments, response.data]);
        } catch (error) {
            // Local state update fallback
            const createdItem = { ...payload, id: Date.now() };
            setAppointments([...appointments, createdItem]);
        }

        setIsAddModalOpen(false);
        setNewAppointment({
            patientName: '',
            doctorName: '',
            appointmentDate: '',
            appointmentTime: '',
            status: 'Scheduled'
        });
    };

    // Cancel / Clear all past or cancelled appointments
    const handleClearCancelled = async () => {
        const cancelledItems = appointments.filter(item => item.status === 'Cancelled');

        if (cancelledItems.length === 0) {
            alert('No cancelled appointments found.');
            return;
        }

        if (!window.confirm(`Are you sure you want to remove ${cancelledItems.length} cancelled appointment(s)?`)) return;

        try {
            await Promise.all(cancelledItems.map(item => axios.delete(`${APPOINTMENTS_API_URL}/${item.id}`)));
            setAppointments(appointments.filter(item => item.status !== 'Cancelled'));
        } catch (error) {
            console.error('Error deleting cancelled appointments, updating local state:', error);
            setAppointments(appointments.filter(item => item.status !== 'Cancelled'));
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 50%, #fae8ff 100%)',
            padding: '2rem 1rem',
            fontFamily: 'Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
            color: '#1e293b'
        }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

                {/* PAGE HEADER */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                    <h2 style={{
                        fontSize: '2rem',
                        fontWeight: '800',
                        color: '#0f172a',
                        margin: 0,
                        background: 'linear-gradient(90deg, #0284c7, #16a34a, #9333ea)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        display: 'inline-block'
                    }}>
                        📅 Patient Appointments
                    </h2>

                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <button
                            onClick={handleClearCancelled}
                            style={{
                                padding: '0.75rem 1.25rem',
                                backgroundColor: '#ef4444',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '10px',
                                fontWeight: '700',
                                fontSize: '0.95rem',
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
                            }}
                        >
                            🗑️ Clear Cancelled
                        </button>

                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            style={{
                                padding: '0.75rem 1.25rem',
                                backgroundColor: '#0284c7',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '10px',
                                fontWeight: '700',
                                fontSize: '0.95rem',
                                cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)'
                            }}
                        >
                            ➕ Book Appointment
                        </button>
                    </div>
                </div>

                {/* SEARCH BAR */}
                <div style={{
                    background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                    padding: '1.25rem 1.5rem',
                    borderRadius: '16px',
                    border: '2px solid #bae6fd',
                    boxShadow: '0 10px 25px -5px rgba(14, 165, 233, 0.15)',
                    marginBottom: '1.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    flexWrap: 'wrap'
                }}>
                    <label style={{ fontWeight: '700', color: '#0369a1', fontSize: '1rem' }}>
                        🔍 Search Patient / Doctor:
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. John Doe or Dr. Sarah"
                        value={searchPatient}
                        onChange={(e) => setSearchPatient(e.target.value)}
                        style={{
                            padding: '0.6rem 1.0rem',
                            borderRadius: '8px',
                            border: '1px solid #7dd3fc',
                            backgroundColor: '#ffffff',
                            fontWeight: '600',
                            color: '#0f172a',
                            outline: 'none',
                            minWidth: '240px'
                        }}
                    />
                    {searchPatient && (
                        <button
                            onClick={() => setSearchPatient('')}
                            style={{
                                padding: '0.6rem 1rem',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: '#94a3b8',
                                color: '#ffffff',
                                fontWeight: '700',
                                cursor: 'pointer'
                            }}
                        >
                            Clear
                        </button>
                    )}
                </div>

                {/* APPOINTMENTS TABLE */}
                <div style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                    padding: '1.5rem',
                    borderRadius: '16px',
                    border: '2px solid #e2e8f0',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)'
                }}>
                    <div style={{ overflowX: 'auto', borderRadius: '12px' }}>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0', textAlign: 'left' }}>
                            <thead>
                            <tr style={{ backgroundColor: '#0284c7', color: '#ffffff' }}>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopLeftRadius: '12px' }}>Appt ID</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Patient Name</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Doctor Name</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Date & Time</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopRightRadius: '12px' }}>Status</th>
                            </tr>
                            </thead>
                            <tbody>
                            {filteredAppointments.length > 0 ? (
                                filteredAppointments.map((item, index) => {
                                    const isCancelled = item.status === 'Cancelled';
                                    const isCompleted = item.status === 'Completed';

                                    return (
                                        <tr
                                            key={item.id}
                                            style={{
                                                backgroundColor: isCancelled
                                                    ? '#fef2f2'
                                                    : isCompleted ? '#f0fdf4' : index % 2 === 0 ? '#ffffff' : '#f8fafc',
                                                borderBottom: '1px solid #e2e8f0'
                                            }}
                                        >
                                            <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: '#0284c7' }}>#{item.id}</td>
                                            <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>{item.patientName}</td>
                                            <td style={{ padding: '0.85rem 1rem', fontWeight: '600', color: '#334155' }}>{item.doctorName}</td>
                                            <td style={{ padding: '0.85rem 1rem', color: '#334155', fontWeight: '600' }}>
                                                {item.appointmentDate} at {item.appointmentTime}
                                            </td>
                                            <td style={{ padding: '0.85rem 1rem', fontWeight: '700' }}>
                                                    <span style={{
                                                        backgroundColor: isCancelled ? '#ef4444' : isCompleted ? '#16a34a' : '#0284c7',
                                                        color: '#ffffff',
                                                        padding: '0.25rem 0.65rem',
                                                        borderRadius: '6px',
                                                        fontSize: '0.78rem',
                                                        fontWeight: '800',
                                                        display: 'inline-block'
                                                    }}>
                                                        {item.status.toUpperCase()}
                                                    </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                                        No appointments found matching <strong>"{searchPatient}"</strong>
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ADD APPOINTMENT MODAL */}
            {isAddModalOpen && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3 style={{ marginTop: 0, color: '#0284c7', fontSize: '1.4rem' }}>➕ Book New Appointment</h3>
                        <form onSubmit={handleAddSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Patient Name:</label>
                                <input
                                    type="text"
                                    required
                                    value={newAppointment.patientName}
                                    onChange={(e) => setNewAppointment({ ...newAppointment, patientName: e.target.value })}
                                    placeholder="Jane Doe"
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Doctor Name:</label>
                                <input
                                    type="text"
                                    required
                                    value={newAppointment.doctorName}
                                    onChange={(e) => setNewAppointment({ ...newAppointment, doctorName: e.target.value })}
                                    placeholder="Dr. Sarah Connor"
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={labelStyle}>Date:</label>
                                    <input
                                        type="date"
                                        required
                                        value={newAppointment.appointmentDate}
                                        onChange={(e) => setNewAppointment({ ...newAppointment, appointmentDate: e.target.value })}
                                        style={inputStyle}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={labelStyle}>Time:</label>
                                    <input
                                        type="time"
                                        required
                                        value={newAppointment.appointmentTime}
                                        onChange={(e) => setNewAppointment({ ...newAppointment, appointmentTime: e.target.value })}
                                        style={inputStyle}
                                    />
                                </div>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={labelStyle}>Status:</label>
                                <select
                                    value={newAppointment.status}
                                    onChange={(e) => setNewAppointment({ ...newAppointment, status: e.target.value })}
                                    style={{ ...inputStyle, backgroundColor: '#ffffff' }}
                                >
                                    <option value="Scheduled">Scheduled</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                <button type="button" onClick={() => setIsAddModalOpen(false)} style={cancelButtonStyle}>Cancel</button>
                                <button type="submit" style={saveButtonStyle}>Book Appointment</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

// STYLES
const modalOverlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000
};

const modalContentStyle = {
    backgroundColor: '#ffffff',
    padding: '2rem',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '450px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
};

const labelStyle = { display: 'block', fontWeight: '700', marginBottom: '0.4rem', color: '#334155', fontSize: '0.9rem' };
const inputStyle = { width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontFamily: 'inherit' };
const cancelButtonStyle = { padding: '0.6rem 1.2rem', backgroundColor: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' };
const saveButtonStyle = { padding: '0.6rem 1.2rem', backgroundColor: '#16a34a', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' };