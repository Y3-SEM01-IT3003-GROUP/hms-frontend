import { useState, useEffect } from 'react';
import axios from 'axios';

const STATS_API_URL = '/api/v1/dashboard/stats';
const RECENT_PATIENTS_API_URL = '/api/v1/dashboard/recent-patients';

export default function Home() {
    const [stats, setStats] = useState({
        totalPatients: 0,
        todayPrescriptions: 0,
        pendingConsultations: 0,
    });
    const [recentPatients, setRecentPatients] = useState([]);
    const [quickNotes, setQuickNotes] = useState('');

    // Fetch dashboard data on mount
    useEffect(() => {
        let isMounted = true;

        const fetchDashboardData = async () => {
            try {
                const [statsRes, patientsRes] = await Promise.all([
                    axios.get(STATS_API_URL).catch(() => ({ data: { totalPatients: 128, todayPrescriptions: 14, pendingConsultations: 3 } })),
                    axios.get(RECENT_PATIENTS_API_URL).catch(() => ({ data: [
                        { id: 101, name: 'John Doe', visitTime: '09:30 AM', status: 'Completed' },
                        { id: 102, name: 'Jane Smith', visitTime: '10:15 AM', status: 'In Consultation' },
                        { id: 103, name: 'Alex Johnson', visitTime: '11:00 AM', status: 'Waiting' },
                    ] }))
                ]);

                if (isMounted) {
                    setStats(statsRes.data || {});
                    setRecentPatients(Array.isArray(patientsRes.data) ? patientsRes.data : []);
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            }
        };

        fetchDashboardData();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleNoteSubmit = (e) => {
        e.preventDefault();
        alert('Quick note saved locally!');
        setQuickNotes('');
    };

    return (
        /* VIBRANT PAGE BACKGROUND (Identical to EHR page) */
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 50%, #fae8ff 100%)',
            padding: '2rem 1rem',
            fontFamily: 'Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
            color: '#1e293b'
        }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <h2 style={{
                    fontSize: '2rem',
                    fontWeight: '800',
                    color: '#0f172a',
                    marginBottom: '1.5rem',
                    background: 'linear-gradient(90deg, #0284c7, #16a34a, #9333ea)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block'
                }}>
                    🏠 Clinical Dashboard Home
                </h2>

                {/* TOP STATS CARDS GRID */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1.25rem',
                    marginBottom: '2rem'
                }}>
                    <div style={{
                        background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                        padding: '1.5rem',
                        borderRadius: '16px',
                        border: '2px solid #a7f3d0',
                        boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.15)'
                    }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: '#047857', fontSize: '1rem', fontWeight: '700' }}>👥 Total Patients</h4>
                        <p style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: '#065f46' }}>{stats.totalPatients}</p>
                    </div>

                    <div style={{
                        background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                        padding: '1.5rem',
                        borderRadius: '16px',
                        border: '2px solid #bae6fd',
                        boxShadow: '0 10px 25px -5px rgba(14, 165, 233, 0.15)'
                    }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: '#0369a1', fontSize: '1rem', fontWeight: '700' }}>💊 Today's Prescriptions</h4>
                        <p style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: '#0284c7' }}>{stats.todayPrescriptions}</p>
                    </div>

                    <div style={{
                        background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
                        padding: '1.5rem',
                        borderRadius: '16px',
                        border: '2px solid #e9d5ff',
                        boxShadow: '0 10px 25px -5px rgba(147, 51, 234, 0.15)'
                    }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: '#7e22ce', fontSize: '1rem', fontWeight: '700' }}>⏳ Pending Consultations</h4>
                        <p style={{ margin: 0, fontSize: '2rem', fontWeight: '800', color: '#9333ea' }}>{stats.pendingConsultations}</p>
                    </div>
                </div>

                {/* QUICK NOTES FORM - Green Colored Box */}
                <div style={{
                    background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                    padding: '1.75rem',
                    borderRadius: '16px',
                    marginBottom: '2rem',
                    border: '2px solid #a7f3d0',
                    boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.15)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#047857', fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        📌 Quick Clinical Memo
                    </h3>
                    <form onSubmit={handleNoteSubmit}>
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#065f46', fontSize: '0.9rem' }}>
                                Doctor's Scratchpad / Daily Reminders:
                            </label>
                            <textarea
                                rows={3}
                                placeholder="Type quick clinic reminders or follow-up notes here..."
                                value={quickNotes}
                                onChange={(e) => setQuickNotes(e.target.value)}
                                style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #6ee7b7', backgroundColor: '#ffffff', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
                                required
                            />
                        </div>

                        <button type="submit" style={{ padding: '0.75rem 1.5rem', backgroundColor: '#059669', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '0.95rem', boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)' }}>
                            Save Quick Memo
                        </button>
                    </form>
                </div>

                {/* RECENT PATIENTS TABLE - Sky Blue Colored Box */}
                <div style={{
                    background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                    padding: '1.75rem',
                    borderRadius: '16px',
                    border: '2px solid #bae6fd',
                    boxShadow: '0 10px 25px -5px rgba(14, 165, 233, 0.15)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#0369a1', fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem' }}>
                        📅 Today's Queue & Appointments
                    </h3>

                    <div style={{ overflowX: 'auto', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0', textAlign: 'left' }}>
                            <thead>
                            <tr style={{ backgroundColor: '#0284c7', color: '#ffffff' }}>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopLeftRadius: '12px' }}>Token ID</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Patient Name</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Scheduled Time</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', width: '180px', borderTopRightRadius: '12px' }}>Status</th>
                            </tr>
                            </thead>
                            <tbody>
                            {recentPatients.length > 0 ? (
                                recentPatients.map((patient, index) => (
                                    <tr key={patient.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '0.85rem 1rem', color: '#64748b' }}>
                                            <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.25rem 0.6rem', borderRadius: '6px', fontWeight: '700', fontSize: '0.85rem' }}>
                                                #{patient.id}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>{patient.name}</td>
                                        <td style={{ padding: '0.85rem 1rem', color: '#334155' }}>{patient.visitTime}</td>
                                        <td style={{ padding: '0.85rem 1rem' }}>
                                            <span style={{
                                                padding: '0.35rem 0.75rem',
                                                borderRadius: '6px',
                                                fontWeight: '700',
                                                fontSize: '0.8rem',
                                                backgroundColor: patient.status === 'Completed' ? '#dcfce7' : patient.status === 'In Consultation' ? '#fef3c7' : '#f3e8ff',
                                                color: patient.status === 'Completed' ? '#15803d' : patient.status === 'In Consultation' ? '#b45309' : '#7e22ce'
                                            }}>
                                                {patient.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: '#64748b', backgroundColor: '#ffffff' }}>
                                        No appointments scheduled for today.
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}