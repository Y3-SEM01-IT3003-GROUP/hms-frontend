import { useState, useEffect } from 'react';
import axios from 'axios';

const DOCTORS_API_URL = '/api/v1/doctors';

const SPECIALTIES = [
    'All Specialties',
    'Cardiology',
    'Neurology',
    'General Medicine',
    'Pediatrics',
    'Orthopedics',
    'Dermatology'
];

export default function DoctorManagement() {
    const [doctors, setDoctors] = useState([]);
    const [selectedSpecialty, setSelectedSpecialty] = useState('All Specialties');

    // Modal States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Form States
    const [newDoctor, setNewDoctor] = useState({
        name: '',
        specialization: 'Cardiology',
        workingHours: '',
        consultationFee: ''
    });

    const [selectedDoctorToDelete, setSelectedDoctorToDelete] = useState('');

    useEffect(() => {
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            const response = await axios.get(DOCTORS_API_URL);
            const data = Array.isArray(response.data) ? response.data : [];
            setDoctors(data);
            if (data.length > 0) setSelectedDoctorToDelete(data[0].id);
        } catch (error) {
            console.error('Error fetching doctors, using fallback data:', error);
            const mockData = [
                { id: 1, name: 'Dr. Sarah Connor', specialization: 'Cardiology', workingHours: '08:00 AM - 02:00 PM', consultationFee: 3500 },
                { id: 2, name: 'Dr. Gregory House', specialization: 'Neurology', workingHours: '10:00 AM - 04:00 PM', consultationFee: 5000 },
                { id: 3, name: 'Dr. Meredith Grey', specialization: 'General Medicine', workingHours: '09:00 AM - 05:00 PM', consultationFee: 2500 },
                { id: 4, name: 'Dr. Shaun Murphy', specialization: 'Pediatrics', workingHours: '08:00 AM - 01:00 PM', consultationFee: 4000 }
            ];
            setDoctors(mockData);
            if (mockData.length > 0) setSelectedDoctorToDelete(mockData[0].id);
        }
    };

    const filteredDoctors = selectedSpecialty === 'All Specialties'
        ? doctors
        : doctors.filter(doc => doc.specialization === selectedSpecialty);

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(DOCTORS_API_URL, newDoctor);
            setDoctors([...doctors, response.data]);
        } catch (error) {
            const createdDoc = { ...newDoctor, id: Date.now() };
            setDoctors([...doctors, createdDoc]);
        }
        setIsAddModalOpen(false);
        setNewDoctor({ name: '', specialization: 'Cardiology', workingHours: '', consultationFee: '' });
    };

    const handleDeleteSubmit = async (e) => {
        e.preventDefault();
        if (!selectedDoctorToDelete) return;

        try {
            await axios.delete(`${DOCTORS_API_URL}/${selectedDoctorToDelete}`);
            setDoctors(doctors.filter(doc => doc.id !== Number(selectedDoctorToDelete) && doc.id !== selectedDoctorToDelete));
        } catch (error) {
            console.error('Error deleting doctor, updating local state:', error);
            setDoctors(doctors.filter(doc => doc.id !== Number(selectedDoctorToDelete) && doc.id !== selectedDoctorToDelete));
        }

        setIsDeleteModalOpen(false);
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
                        👨‍⚕️ Doctor Management Directory
                    </h2>

                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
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
                            ➕ Add New Doctor
                        </button>

                        <button
                            onClick={() => {
                                if (doctors.length > 0 && !selectedDoctorToDelete) {
                                    setSelectedDoctorToDelete(doctors[0].id);
                                }
                                setIsDeleteModalOpen(true);
                            }}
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
                            🗑️ Delete Current Doctor
                        </button>
                    </div>
                </div>

                {/* FILTER CARD */}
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
                        🔍 Filter by Specialty:
                    </label>
                    <select
                        value={selectedSpecialty}
                        onChange={(e) => setSelectedSpecialty(e.target.value)}
                        style={{
                            padding: '0.6rem 1.0rem',
                            borderRadius: '8px',
                            border: '1px solid #7dd3fc',
                            backgroundColor: '#ffffff',
                            fontWeight: '600',
                            color: '#0f172a',
                            outline: 'none',
                            cursor: 'pointer',
                            minWidth: '220px'
                        }}
                    >
                        {SPECIALTIES.map(spec => (
                            <option key={spec} value={spec}>{spec}</option>
                        ))}
                    </select>
                </div>

                {/* DOCTORS TABLE */}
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
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopLeftRadius: '12px' }}>Doctor Name</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Specialization</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Working Hours</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopRightRadius: '12px' }}>Consultation Fee</th>
                            </tr>
                            </thead>
                            <tbody>
                            {filteredDoctors.length > 0 ? (
                                filteredDoctors.map((doc, index) => (
                                    <tr key={doc.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>{doc.name}</td>
                                        <td style={{ padding: '0.85rem 1rem' }}>
                                            <span style={{ backgroundColor: '#f3e8ff', color: '#7e22ce', padding: '0.25rem 0.6rem', borderRadius: '6px', fontWeight: '700', fontSize: '0.85rem' }}>
                                                {doc.specialization}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.85rem 1rem', color: '#334155', fontWeight: '500' }}>{doc.workingHours}</td>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#16a34a' }}>
                                            Rs. {Number(doc.consultationFee).toLocaleString('en-US')}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                                        No doctors found.
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ADD DOCTOR MODAL */}
            {isAddModalOpen && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3 style={{ marginTop: 0, color: '#0284c7', fontSize: '1.4rem' }}>➕ Add New Doctor</h3>
                        <form onSubmit={handleAddSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Doctor Name:</label>
                                <input
                                    type="text"
                                    required
                                    value={newDoctor.name}
                                    onChange={(e) => setNewDoctor({ ...newDoctor, name: e.target.value })}
                                    placeholder="Dr. John Doe"
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Specialization:</label>
                                <select
                                    value={newDoctor.specialization}
                                    onChange={(e) => setNewDoctor({ ...newDoctor, specialization: e.target.value })}
                                    style={inputStyle}
                                >
                                    {SPECIALTIES.filter(s => s !== 'All Specialties').map(spec => (
                                        <option key={spec} value={spec}>{spec}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Working Hours:</label>
                                <input
                                    type="text"
                                    required
                                    value={newDoctor.workingHours}
                                    onChange={(e) => setNewDoctor({ ...newDoctor, workingHours: e.target.value })}
                                    placeholder="09:00 AM - 05:00 PM"
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={labelStyle}>Consultation Fee (LKR):</label>
                                <input
                                    type="number"
                                    required
                                    value={newDoctor.consultationFee}
                                    onChange={(e) => setNewDoctor({ ...newDoctor, consultationFee: e.target.value })}
                                    placeholder="2500"
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                <button type="button" onClick={() => setIsAddModalOpen(false)} style={cancelButtonStyle}>Cancel</button>
                                <button type="submit" style={saveButtonStyle}>Add Doctor</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DELETE DOCTOR MODAL */}
            {isDeleteModalOpen && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3 style={{ marginTop: 0, color: '#dc2626', fontSize: '1.4rem' }}>🗑️ Delete Current Doctor</h3>
                        {doctors.length > 0 ? (
                            <form onSubmit={handleDeleteSubmit}>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={labelStyle}>Select Doctor to Remove:</label>
                                    <select
                                        value={selectedDoctorToDelete}
                                        onChange={(e) => setSelectedDoctorToDelete(e.target.value)}
                                        style={inputStyle}
                                    >
                                        {doctors.map(doc => (
                                            <option key={doc.id} value={doc.id}>
                                                {doc.name} ({doc.specialization})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                    <button type="button" onClick={() => setIsDeleteModalOpen(false)} style={cancelButtonStyle}>Cancel</button>
                                    <button type="submit" style={deleteButtonStyle}>Delete Doctor</button>
                                </div>
                            </form>
                        ) : (
                            <div>
                                <p style={{ color: '#64748b' }}>No doctors available to delete.</p>
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button type="button" onClick={() => setIsDeleteModalOpen(false)} style={cancelButtonStyle}>Close</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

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
const deleteButtonStyle = { padding: '0.6rem 1.2rem', backgroundColor: '#dc2626', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' };