import { useState, useEffect } from 'react';
import axios from 'axios';

const PATIENTS_API_URL = '/api/v1/patients';
const DOCTORS_API_URL = '/api/v1/doctors';

export default function PatientManagement() {
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [searchId, setSearchId] = useState('');

    // Modal States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Form States
    const [newPatient, setNewPatient] = useState({
        name: '',
        age: '',
        gender: 'Male',
        contact: '',
        assignedDoctor: ''
    });

    const [selectedPatientToDelete, setSelectedPatientToDelete] = useState('');

    // Fetch patients & doctors on component mount
    useEffect(() => {
        fetchPatients();
        fetchDoctors();
    }, []);

    const fetchPatients = async () => {
        try {
            const response = await axios.get(PATIENTS_API_URL);
            const data = Array.isArray(response.data) ? response.data : [];
            setPatients(data);
            if (data.length > 0) setSelectedPatientToDelete(data[0].id);
        } catch (error) {
            console.error('Error fetching patients, using fallback data:', error);
            // Fallback Mock Data
            const mockData = [
                { id: 101, name: 'John Doe', age: 45, gender: 'Male', contact: '+1 555-0192', assignedDoctor: 'Dr. Sarah Connor' },
                { id: 102, name: 'Jane Smith', age: 32, gender: 'Female', contact: '+1 555-0143', assignedDoctor: 'Dr. Gregory House' },
                { id: 103, name: 'Alex Johnson', age: 28, gender: 'Other', contact: '+1 555-0188', assignedDoctor: 'Dr. Meredith Grey' },
                { id: 104, name: 'Emily Davis', age: 8, gender: 'Female', contact: '+1 555-0177', assignedDoctor: 'Dr. Shaun Murphy' }
            ];
            setPatients(mockData);
            if (mockData.length > 0) setSelectedPatientToDelete(mockData[0].id);
        }
    };

    const fetchDoctors = async () => {
        try {
            const response = await axios.get(DOCTORS_API_URL);
            const data = Array.isArray(response.data) ? response.data : [];
            setDoctors(data);
            if (data.length > 0) setNewPatient(prev => ({ ...prev, assignedDoctor: data[0].name }));
        } catch (error) {
            console.error('Error fetching doctors for assignment:', error);
            const fallbackDoctors = [
                'Dr. Sarah Connor',
                'Dr. Gregory House',
                'Dr. Meredith Grey',
                'Dr. Shaun Murphy'
            ];
            setDoctors(fallbackDoctors.map((name, i) => ({ id: i + 1, name })));
            setNewPatient(prev => ({ ...prev, assignedDoctor: fallbackDoctors[0] }));
        }
    };

    // Filter patients by Patient ID
    const filteredPatients = patients.filter(patient =>
        patient.id.toString().toLowerCase().includes(searchId.trim().toLowerCase())
    );

    // Handlers
    const handleAddSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(PATIENTS_API_URL, newPatient);
            setPatients([...patients, response.data]);
        } catch (error) {
            // Local state update fallback
            const createdPatient = { ...newPatient, id: Date.now() };
            setPatients([...patients, createdPatient]);
        }
        setIsAddModalOpen(false);
        setNewPatient({
            name: '',
            age: '',
            gender: 'Male',
            contact: '',
            assignedDoctor: doctors.length > 0 ? doctors[0].name : ''
        });
    };

    const handleDeleteSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPatientToDelete) return;

        try {
            await axios.delete(`${PATIENTS_API_URL}/${selectedPatientToDelete}`);
            setPatients(patients.filter(p => p.id !== Number(selectedPatientToDelete) && p.id !== selectedPatientToDelete));
        } catch (error) {
            console.error('Error deleting patient, updating local state:', error);
            setPatients(patients.filter(p => p.id !== Number(selectedPatientToDelete) && p.id !== selectedPatientToDelete));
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
                        🏥 Patient Management Directory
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
                            ➕ Add New Patient
                        </button>

                        <button
                            onClick={() => {
                                if (patients.length > 0 && !selectedPatientToDelete) {
                                    setSelectedPatientToDelete(patients[0].id);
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
                            🗑️ Delete Current Patient
                        </button>
                    </div>
                </div>

                {/* SEARCH BY ID BAR */}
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
                        🔍 Filter by Patient ID:
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. 101"
                        value={searchId}
                        onChange={(e) => setSearchId(e.target.value)}
                        style={{
                            padding: '0.6rem 1.0rem',
                            borderRadius: '8px',
                            border: '1px solid #7dd3fc',
                            backgroundColor: '#ffffff',
                            fontWeight: '600',
                            color: '#0f172a',
                            outline: 'none',
                            minWidth: '220px'
                        }}
                    />
                    {searchId && (
                        <button
                            onClick={() => setSearchId('')}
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

                {/* PATIENTS TABLE */}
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
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopLeftRadius: '12px' }}>ID</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Patient Name</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Age</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Gender</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Contact Info</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopRightRadius: '12px' }}>Assigned Doctor</th>
                            </tr>
                            </thead>
                            <tbody>
                            {filteredPatients.length > 0 ? (
                                filteredPatients.map((patient, index) => (
                                    <tr key={patient.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: '#0284c7' }}>#{patient.id}</td>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>{patient.name}</td>
                                        <td style={{ padding: '0.85rem 1rem', color: '#334155', fontWeight: '600' }}>{patient.age} yrs</td>
                                        <td style={{ padding: '0.85rem 1rem' }}>
                                            <span style={{
                                                backgroundColor: patient.gender === 'Male' ? '#e0f2fe' : patient.gender === 'Female' ? '#fce7f3' : '#f3e8ff',
                                                color: patient.gender === 'Male' ? '#0369a1' : patient.gender === 'Female' ? '#be185d' : '#7e22ce',
                                                padding: '0.25rem 0.6rem',
                                                borderRadius: '6px',
                                                fontWeight: '700',
                                                fontSize: '0.85rem'
                                            }}>
                                                {patient.gender}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.85rem 1rem', color: '#334155', fontWeight: '500' }}>{patient.contact}</td>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#16a34a' }}>{patient.assignedDoctor}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                                        No patient found with ID: <strong>"{searchId}"</strong>
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ADD PATIENT MODAL */}
            {isAddModalOpen && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3 style={{ marginTop: 0, color: '#0284c7', fontSize: '1.4rem' }}>➕ Add New Patient</h3>
                        <form onSubmit={handleAddSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Patient Name:</label>
                                <input
                                    type="text"
                                    required
                                    value={newPatient.name}
                                    onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                                    placeholder="John Doe"
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={labelStyle}>Age:</label>
                                    <input
                                        type="number"
                                        required
                                        value={newPatient.age}
                                        onChange={(e) => setNewPatient({ ...newPatient, age: e.target.value })}
                                        placeholder="30"
                                        style={inputStyle}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={labelStyle}>Gender:</label>
                                    <select
                                        value={newPatient.gender}
                                        onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value })}
                                        style={inputStyle}
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Contact Number:</label>
                                <input
                                    type="text"
                                    required
                                    value={newPatient.contact}
                                    onChange={(e) => setNewPatient({ ...newPatient, contact: e.target.value })}
                                    placeholder="+1 555-0192"
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={labelStyle}>Assigned Doctor:</label>
                                <select
                                    value={newPatient.assignedDoctor}
                                    onChange={(e) => setNewPatient({ ...newPatient, assignedDoctor: e.target.value })}
                                    style={inputStyle}
                                >
                                    {doctors.map(doc => (
                                        <option key={doc.id || doc.name} value={doc.name}>{doc.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                <button type="button" onClick={() => setIsAddModalOpen(false)} style={cancelButtonStyle}>Cancel</button>
                                <button type="submit" style={saveButtonStyle}>Add Patient</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DELETE PATIENT MODAL */}
            {isDeleteModalOpen && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3 style={{ marginTop: 0, color: '#dc2626', fontSize: '1.4rem' }}>🗑️ Delete Current Patient</h3>
                        {patients.length > 0 ? (
                            <form onSubmit={handleDeleteSubmit}>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={labelStyle}>Select Patient to Remove:</label>
                                    <select
                                        value={selectedPatientToDelete}
                                        onChange={(e) => setSelectedPatientToDelete(e.target.value)}
                                        style={inputStyle}
                                    >
                                        {patients.map(p => (
                                            <option key={p.id} value={p.id}>
                                                {p.name} (ID: {p.id})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                    <button type="button" onClick={() => setIsDeleteModalOpen(false)} style={cancelButtonStyle}>Cancel</button>
                                    <button type="submit" style={deleteButtonStyle}>Delete Patient</button>
                                </div>
                            </form>
                        ) : (
                            <div>
                                <p style={{ color: '#64748b' }}>No patients available to delete.</p>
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
const deleteButtonStyle = { padding: '0.6rem 1.2rem', backgroundColor: '#dc2626', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' };