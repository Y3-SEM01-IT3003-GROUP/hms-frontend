import { useState, useEffect } from 'react';
import axios from 'axios';

const BILLING_API_URL = '/api/v1/billing';

export default function BillingManagement() {
    const [invoices, setInvoices] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal State
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Form State (Invoice Creation)
    const [newInvoice, setNewInvoice] = useState({
        patientName: '',
        consultationFee: 0,
        medicationFee: 0,
        labFee: 0,
        roomFee: 0,
        status: 'PENDING'
    });

    // Auto-calculated total amount on frontend before submission
    const totalAmount =
        (parseFloat(newInvoice.consultationFee) || 0) +
        (parseFloat(newInvoice.medicationFee) || 0) +
        (parseFloat(newInvoice.labFee) || 0) +
        (parseFloat(newInvoice.roomFee) || 0);

    // Fetch Invoices on Mount
    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const response = await axios.get(BILLING_API_URL);
            const data = Array.isArray(response.data) ? response.data : [];
            setInvoices(data);
        } catch (error) {
            console.error('Error fetching billing data, using fallback mock data:', error);
            // Fallback Mock Data
            const mockData = [
                { id: 1001, patientName: 'John Doe', consultationFee: 50, medicationFee: 25, labFee: 100, roomFee: 0, totalAmount: 175, status: 'PENDING', date: '2026-07-28' },
                { id: 1002, patientName: 'Alice Smith', consultationFee: 80, medicationFee: 40, labFee: 0, roomFee: 150, totalAmount: 270, status: 'PAID', date: '2026-07-29' },
                { id: 1003, patientName: 'Michael Brown', consultationFee: 50, medicationFee: 10, labFee: 30, roomFee: 0, totalAmount: 90, status: 'VOIDED', date: '2026-07-30' },
                { id: 1004, patientName: 'Emma Watson', consultationFee: 100, medicationFee: 60, labFee: 200, roomFee: 300, totalAmount: 660, status: 'PENDING', date: '2026-07-31' },
            ];
            setInvoices(mockData);
        }
    };

    // Filter invoices by Patient Name or Invoice ID
    const filteredInvoices = invoices.filter(item =>
        item.patientName.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        item.id.toString().includes(searchQuery.trim())
    );

    // Form Submission Handler
    const handleCreateInvoice = async (e) => {
        e.preventDefault();

        const payload = {
            ...newInvoice,
            consultationFee: parseFloat(newInvoice.consultationFee) || 0,
            medicationFee: parseFloat(newInvoice.medicationFee) || 0,
            labFee: parseFloat(newInvoice.labFee) || 0,
            roomFee: parseFloat(newInvoice.roomFee) || 0,
            totalAmount: totalAmount,
            date: new Date().toISOString().split('T')[0]
        };

        try {
            const response = await axios.post(BILLING_API_URL, payload);
            setInvoices([response.data, ...invoices]);
        } catch (error) {
            // Local state fallback
            const createdItem = { ...payload, id: Math.floor(1000 + Math.random() * 9000) };
            setInvoices([createdItem, ...invoices]);
        }

        // Reset and close
        setIsCreateModalOpen(false);
        setNewInvoice({
            patientName: '',
            consultationFee: 0,
            medicationFee: 0,
            labFee: 0,
            roomFee: 0,
            status: 'PENDING'
        });
    };

    // Quick Action: Mark as Paid (PUT Call)
    const handleMarkAsPaid = async (id) => {
        try {
            await axios.put(`${BILLING_API_URL}/${id}`, { status: 'PAID' });
            setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status: 'PAID' } : inv));
        } catch (error) {
            console.error('Error updating invoice status to PAID:', error);
            // Fallback local update
            setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status: 'PAID' } : inv));
        }
    };

    // Quick Action: Void Invoice (PUT Call)
    const handleVoidInvoice = async (id) => {
        if (!window.confirm(`Are you sure you want to void Invoice #${id}?`)) return;

        try {
            await axios.put(`${BILLING_API_URL}/${id}`, { status: 'VOIDED' });
            setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status: 'VOIDED' } : inv));
        } catch (error) {
            console.error('Error setting bill state to VOIDED:', error);
            // Fallback local update
            setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status: 'VOIDED' } : inv));
        }
    };

    // Status Chip Color Helper
    const getStatusChipStyle = (status) => {
        switch (status) {
            case 'PAID':
                return { backgroundColor: '#16a34a', color: '#ffffff' };
            case 'VOIDED':
                return { backgroundColor: '#64748b', color: '#ffffff' };
            case 'PENDING':
            default:
                return { backgroundColor: '#eab308', color: '#ffffff' };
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
                        margin: 0,
                        background: 'linear-gradient(90deg, #0284c7, #16a34a, #9333ea)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        display: 'inline-block'
                    }}>
                        💳 Billing & Invoice Management
                    </h2>

                    <button
                        onClick={() => setIsCreateModalOpen(true)}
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
                        ➕ Create New Invoice
                    </button>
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
                        🔍 Search Billing History:
                    </label>
                    <input
                        type="text"
                        placeholder="Patient name or Invoice ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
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
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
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

                {/* BILLING HISTORY TABLE */}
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
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopLeftRadius: '12px' }}>Invoice ID</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Patient Name</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Date</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Total Amount</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Status</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopRightRadius: '12px' }}>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {filteredInvoices.length > 0 ? (
                                filteredInvoices.map((item, index) => (
                                    <tr
                                        key={item.id}
                                        style={{
                                            backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc',
                                            borderBottom: '1px solid #e2e8f0'
                                        }}
                                    >
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: '#0284c7' }}>#{item.id}</td>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>{item.patientName}</td>
                                        <td style={{ padding: '0.85rem 1rem', color: '#475569', fontWeight: '600' }}>{item.date}</td>
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: '#0f172a' }}>
                                            ${item.totalAmount.toFixed(2)}
                                        </td>
                                        {/* STATUS CHIPS ("PENDING", "PAID", "VOIDED") */}
                                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700' }}>
                                                <span style={{
                                                    ...getStatusChipStyle(item.status),
                                                    padding: '0.3rem 0.75rem',
                                                    borderRadius: '12px',
                                                    fontSize: '0.78rem',
                                                    fontWeight: '800',
                                                    display: 'inline-block',
                                                    letterSpacing: '0.5px'
                                                }}>
                                                    {item.status}
                                                </span>
                                        </td>
                                        {/* QUICK ACTION BUTTONS */}
                                        <td style={{ padding: '0.85rem 1rem' }}>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                {item.status === 'PENDING' && (
                                                    <button
                                                        onClick={() => handleMarkAsPaid(item.id)}
                                                        style={{
                                                            padding: '0.4rem 0.8rem',
                                                            backgroundColor: '#16a34a',
                                                            color: '#ffffff',
                                                            border: 'none',
                                                            borderRadius: '6px',
                                                            fontWeight: '700',
                                                            fontSize: '0.8rem',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        Mark as Paid
                                                    </button>
                                                )}
                                                {item.status !== 'VOIDED' && (
                                                    <button
                                                        onClick={() => handleVoidInvoice(item.id)}
                                                        style={{
                                                            padding: '0.4rem 0.8rem',
                                                            backgroundColor: '#ef4444',
                                                            color: '#ffffff',
                                                            border: 'none',
                                                            borderRadius: '6px',
                                                            fontWeight: '700',
                                                            fontSize: '0.8rem',
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        Void Invoice
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                                        No billing records found.
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* CREATE INVOICE MODAL */}
            {isCreateModalOpen && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3 style={{ marginTop: 0, color: '#0284c7', fontSize: '1.4rem' }}>📄 Create New Invoice</h3>
                        <form onSubmit={handleCreateInvoice}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Patient Name:</label>
                                <input
                                    type="text"
                                    required
                                    value={newInvoice.patientName}
                                    onChange={(e) => setNewInvoice({ ...newInvoice, patientName: e.target.value })}
                                    placeholder="e.g. John Doe"
                                    style={inputStyle}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                                <div>
                                    <label style={labelStyle}>Consultation Fee ($):</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={newInvoice.consultationFee}
                                        onChange={(e) => setNewInvoice({ ...newInvoice, consultationFee: e.target.value })}
                                        style={inputStyle}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Medication Fee ($):</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={newInvoice.medicationFee}
                                        onChange={(e) => setNewInvoice({ ...newInvoice, medicationFee: e.target.value })}
                                        style={inputStyle}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Lab Fee ($):</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={newInvoice.labFee}
                                        onChange={(e) => setNewInvoice({ ...newInvoice, labFee: e.target.value })}
                                        style={inputStyle}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Room Fee ($):</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={newInvoice.roomFee}
                                        onChange={(e) => setNewInvoice({ ...newInvoice, roomFee: e.target.value })}
                                        style={inputStyle}
                                    />
                                </div>
                            </div>

                            {/* AUTOMATIC CALCULATED TOTAL DISPLAY */}
                            <div style={{
                                backgroundColor: '#f0f9ff',
                                border: '2px solid #7dd3fc',
                                padding: '0.85rem',
                                borderRadius: '10px',
                                marginBottom: '1.25rem',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <span style={{ fontWeight: '800', color: '#0369a1' }}>Calculated Total Amount:</span>
                                <span style={{ fontWeight: '900', color: '#16a34a', fontSize: '1.2rem' }}>
                                    ${totalAmount.toFixed(2)}
                                </span>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                <button type="button" onClick={() => setIsCreateModalOpen(false)} style={cancelButtonStyle}>Cancel</button>
                                <button type="submit" style={saveButtonStyle}>Generate Invoice</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

// INLINE STYLES MATCHING DASHBOARD THEME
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
    maxWidth: '480px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
};

const labelStyle = { display: 'block', fontWeight: '700', marginBottom: '0.3rem', color: '#334155', fontSize: '0.85rem' };
const inputStyle = { width: '100%', padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', fontFamily: 'inherit' };
const cancelButtonStyle = { padding: '0.65rem 1.25rem', backgroundColor: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' };
const saveButtonStyle = { padding: '0.65rem 1.25rem', backgroundColor: '#16a34a', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' };