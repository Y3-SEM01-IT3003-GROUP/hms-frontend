import { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = '/api/v1/prescriptions';

export default function PrescriptionEHR() {
    const [prescriptions, setPrescriptions] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Create Form State
    const [formData, setFormData] = useState({
        patientName: '',
        medicinesAndDosage: ''
    });

    // Edit Modal State
    const [editingRecord, setEditingRecord] = useState(null);

    // 1. READ: Fetch all prescriptions
    useEffect(() => {
        let isMounted = true;

        const fetchPrescriptions = async () => {
            try {
                const response = await axios.get(API_BASE_URL);
                if (isMounted) {
                    if (Array.isArray(response.data)) {
                        setPrescriptions(response.data);
                    } else if (response.data && Array.isArray(response.data.prescriptions)) {
                        setPrescriptions(response.data.prescriptions);
                    } else {
                        setPrescriptions([]);
                    }
                }
            } catch (error) {
                console.error('Error fetching medical history:', error);
                if (isMounted) {
                    setPrescriptions([]);
                }
            }
        };

        fetchPrescriptions();

        return () => {
            isMounted = false;
        };
    }, []);

    // Re-fetch helper function for form actions
    const refetchPrescriptions = async () => {
        try {
            const response = await axios.get(API_BASE_URL);
            if (Array.isArray(response.data)) {
                setPrescriptions(response.data);
            } else if (response.data && Array.isArray(response.data.prescriptions)) {
                setPrescriptions(response.data.prescriptions);
            } else {
                setPrescriptions([]);
            }
        } catch (error) {
            console.error('Error fetching medical history:', error);
            setPrescriptions([]);
        }
    };

    // 2. CREATE: Submit new consultation & prescription
    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(API_BASE_URL, formData);
            setFormData({ patientName: '', medicinesAndDosage: '' });
            await refetchPrescriptions();
        } catch (error) {
            console.error('Error creating record:', error);
        }
    };

    // 3. UPDATE: Submit pre-filled edited record
    const handleUpdateSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`${API_BASE_URL}/${editingRecord.id}`, editingRecord);
            setEditingRecord(null);
            await refetchPrescriptions();
        } catch (error) {
            console.error('Error updating record:', error);
        }
    };

    // 4. DELETE: Direct delete button
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this record?')) {
            try {
                await axios.delete(`${API_BASE_URL}/${id}`);
                await refetchPrescriptions();
            } catch (error) {
                console.error('Error deleting record:', error);
            }
        }
    };

    // Safe filter check using Array.isArray
    const filteredRecords = Array.isArray(prescriptions)
        ? prescriptions.filter((item) =>
            item.patientName?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : [];

    return (
        /* VIBRANT PAGE BACKGROUND */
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
                    🩺 EHR & Prescription Management
                </h2>

                {/* CREATE FORM - Teal / Green Colored Box */}
                <div style={{
                    background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                    padding: '1.75rem',
                    borderRadius: '16px',
                    marginBottom: '2rem',
                    border: '2px solid #a7f3d0',
                    boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.15)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#047857', fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        📝 Create Consultation Note & Prescription
                    </h3>
                    <form onSubmit={handleCreateSubmit}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#065f46', fontSize: '0.9rem' }}>Patient Name:</label>
                            <input
                                type="text"
                                placeholder="Enter patient name"
                                value={formData.patientName}
                                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                                style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #6ee7b7', backgroundColor: '#ffffff', outline: 'none', boxSizing: 'border-box' }}
                                required
                            />
                        </div>

                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#065f46', fontSize: '0.9rem' }}>
                                Medicines and Dosage Instructions:
                            </label>
                            <textarea
                                rows={4}
                                placeholder="e.g., Amoxicillin 500mg - 1 capsule every 8 hours for 7 days"
                                value={formData.medicinesAndDosage}
                                onChange={(e) => setFormData({ ...formData, medicinesAndDosage: e.target.value })}
                                style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #6ee7b7', backgroundColor: '#ffffff', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
                                required
                            />
                        </div>

                        <button type="submit" style={{ padding: '0.75rem 1.5rem', backgroundColor: '#059669', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '0.95rem', boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)', transition: 'transform 0.1s' }}>
                            Save Prescription
                        </button>
                    </form>
                </div>

                {/* READ TABLE & SEARCH - Sky Blue Colored Box */}
                <div style={{
                    background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                    padding: '1.75rem',
                    borderRadius: '16px',
                    border: '2px solid #bae6fd',
                    boxShadow: '0 10px 25px -5px rgba(14, 165, 233, 0.15)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#0369a1', fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem' }}>
                        📋 Patient Medical History
                    </h3>

                    <input
                        type="text"
                        placeholder="🔍 Instant search by patient name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ width: '100%', padding: '0.85rem 1rem', marginBottom: '1.25rem', borderRadius: '10px', border: '2px solid #7dd3fc', backgroundColor: '#ffffff', boxSizing: 'border-box', fontSize: '0.95rem', outline: 'none' }}
                    />

                    <div style={{ overflowX: 'auto', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0', textAlign: 'left' }}>
                            <thead>
                            <tr style={{ backgroundColor: '#0284c7', color: '#ffffff' }}>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopLeftRadius: '12px' }}>ID</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Patient Name</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Medicines & Dosage</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', width: '150px', borderTopRightRadius: '12px' }}>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {filteredRecords.length > 0 ? (
                                filteredRecords.map((record, index) => (
                                    <tr key={record.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                        <td style={{ padding: '0.85rem 1rem', color: '#64748b' }}>
                                            <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.25rem 0.6rem', borderRadius: '6px', fontWeight: '700', fontSize: '0.85rem' }}>
                                                #{record.id}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>{record.patientName}</td>
                                        <td style={{ padding: '0.85rem 1rem', whiteSpace: 'pre-wrap', color: '#334155', lineHeight: '1.5' }}>{record.medicinesAndDosage}</td>
                                        <td style={{ padding: '0.85rem 1rem' }}>
                                            <button
                                                onClick={() => setEditingRecord(record)}
                                                style={{ marginRight: '0.4rem', padding: '0.45rem 0.8rem', backgroundColor: '#d97706', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem', boxShadow: '0 2px 4px rgba(217, 119, 6, 0.25)' }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(record.id)}
                                                style={{ padding: '0.45rem 0.8rem', backgroundColor: '#dc2626', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem', boxShadow: '0 2px 4px rgba(220, 38, 38, 0.25)' }}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: '#64748b', backgroundColor: '#ffffff' }}>
                                        No medical records found.
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* EDIT MODAL - Purple Accent Box */}
                {editingRecord && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                        <div style={{ background: 'linear-gradient(135deg, #ffffff 0%, #faf5ff 100%)', padding: '2rem', borderRadius: '16px', width: '500px', maxWidth: '90%', border: '2px solid #e9d5ff', boxShadow: '0 25px 50px -12px rgba(147, 51, 234, 0.25)' }}>
                            <h3 style={{ marginTop: 0, color: '#7e22ce', fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem' }}>✏️ Edit Prescription Details</h3>
                            <form onSubmit={handleUpdateSubmit}>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#6b21a8', fontSize: '0.9rem' }}>Patient Name:</label>
                                    <input
                                        type="text"
                                        value={editingRecord.patientName}
                                        onChange={(e) => setEditingRecord({ ...editingRecord, patientName: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #c084fc', outline: 'none', boxSizing: 'border-box' }}
                                        required
                                    />
                                </div>

                                <div style={{ marginBottom: '1.25rem' }}>
                                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#6b21a8', fontSize: '0.9rem' }}>Medicines & Dosage Instructions:</label>
                                    <textarea
                                        rows={4}
                                        value={editingRecord.medicinesAndDosage}
                                        onChange={(e) => setEditingRecord({ ...editingRecord, medicinesAndDosage: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #c084fc', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
                                        required
                                    />
                                </div>

                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                    <button type="button" onClick={() => setEditingRecord(null)} style={{ padding: '0.65rem 1.25rem', backgroundColor: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>
                                        Cancel
                                    </button>
                                    <button type="submit" style={{ padding: '0.65rem 1.25rem', backgroundColor: '#9333ea', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', boxShadow: '0 4px 12px rgba(147, 51, 234, 0.3)' }}>
                                        Update Record
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}