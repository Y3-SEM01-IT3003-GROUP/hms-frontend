import { useState, useEffect } from 'react';
import axios from 'axios';

const INVENTORY_API_URL = '/api/v1/pharmacy/inventory';

export default function PharmacyManagement() {
    const [inventory, setInventory] = useState([]);
    const [searchName, setSearchName] = useState('');

    // Modal States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Form States
    const [newItem, setNewItem] = useState({
        name: '',
        stockQuantity: '',
        price: '',
        expiryDate: ''
    });

    useEffect(() => {
        fetchInventory();
    }, []);

    const fetchInventory = async () => {
        try {
            const response = await axios.get(INVENTORY_API_URL);
            const data = Array.isArray(response.data) ? response.data : [];
            setInventory(data);
        } catch (error) {
            console.error('Error fetching inventory, using fallback mock data:', error);
            const mockData = [
                { id: 101, name: 'Paracetamol 500mg', stockQuantity: 150, price: 15.50, expiryDate: '2027-10-15' },
                { id: 102, name: 'Amoxicillin 250mg', stockQuantity: 8, price: 120.00, expiryDate: '2026-08-30' },
                { id: 103, name: 'Ibuprofen 400mg', stockQuantity: 4, price: 48.75, expiryDate: '2025-12-01' },
                { id: 104, name: 'Cetirizine 10mg', stockQuantity: 45, price: 25.00, expiryDate: '2028-02-20' },
                { id: 105, name: 'Omeprazole 20mg', stockQuantity: 5, price: 150.00, expiryDate: '2026-05-10' }
            ];
            setInventory(mockData);
        }
    };

    const filteredInventory = inventory.filter(item =>
        item.name.toLowerCase().includes(searchName.trim().toLowerCase())
    );

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            ...newItem,
            stockQuantity: Number(newItem.stockQuantity),
            price: Number(newItem.price)
        };

        try {
            const response = await axios.post(INVENTORY_API_URL, payload);
            setInventory([...inventory, response.data]);
        } catch (error) {
            const createdItem = { ...payload, id: Date.now() };
            setInventory([...inventory, createdItem]);
        }

        setIsAddModalOpen(false);
        setNewItem({ name: '', stockQuantity: '', price: '', expiryDate: '' });
    };

    const handleDeleteExpiredItems = async () => {
        const today = new Date().toISOString().split('T')[0];
        const expiredItems = inventory.filter(item => item.expiryDate <= today);

        if (expiredItems.length === 0) {
            alert('No expired items found in the inventory.');
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${expiredItems.length} expired item(s)?`)) return;

        try {
            await Promise.all(expiredItems.map(item => axios.delete(`${INVENTORY_API_URL}/${item.id}`)));
            setInventory(inventory.filter(item => item.expiryDate > today));
        } catch (error) {
            console.error('Error deleting expired items, updating local state:', error);
            setInventory(inventory.filter(item => item.expiryDate > today));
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
                        💊 Pharmacy Inventory Management
                    </h2>

                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <button
                            onClick={handleDeleteExpiredItems}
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
                            🗑️ Delete Expired Items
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
                            ➕ Add New Stock Item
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
                        🔍 Filter by Medicine Name:
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. Paracetamol"
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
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
                    {searchName && (
                        <button
                            onClick={() => setSearchName('')}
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

                {/* INVENTORY TABLE */}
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
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Item Name</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Stock Quantity</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Price (LKR)</th>
                                <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopRightRadius: '12px' }}>Expiry Date</th>
                            </tr>
                            </thead>
                            <tbody>
                            {filteredInventory.length > 0 ? (
                                filteredInventory.map((item, index) => {
                                    const isLowStock = item.stockQuantity < 10;
                                    const today = new Date().toISOString().split('T')[0];
                                    const isExpired = item.expiryDate <= today;

                                    return (
                                        <tr
                                            key={item.id}
                                            style={{
                                                backgroundColor: isExpired
                                                    ? '#fef2f2'
                                                    : isLowStock ? '#fffbeb' : index % 2 === 0 ? '#ffffff' : '#f8fafc',
                                                borderBottom: '1px solid #e2e8f0'
                                            }}
                                        >
                                            <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: '#0284c7' }}>#{item.id}</td>
                                            <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>{item.name}</td>
                                            <td style={{ padding: '0.85rem 1rem', fontWeight: '700' }}>
                                                {item.stockQuantity} units
                                                {isLowStock && (
                                                    <span style={{
                                                        marginLeft: '0.6rem',
                                                        backgroundColor: '#f59e0b',
                                                        color: '#ffffff',
                                                        padding: '0.2rem 0.5rem',
                                                        borderRadius: '6px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: '800',
                                                        display: 'inline-block'
                                                    }}>
                                                            ⚠️ LOW STOCK
                                                        </span>
                                                )}
                                            </td>
                                            <td style={{ padding: '0.85rem 1rem', color: '#334155', fontWeight: '600' }}>
                                                Rs. {Number(item.price).toFixed(2)}
                                            </td>
                                            <td style={{ padding: '0.85rem 1rem', color: isExpired ? '#ef4444' : '#334155', fontWeight: '700' }}>
                                                {item.expiryDate}
                                                {isExpired && (
                                                    <span style={{
                                                        marginLeft: '0.6rem',
                                                        backgroundColor: '#ef4444',
                                                        color: '#ffffff',
                                                        padding: '0.2rem 0.5rem',
                                                        borderRadius: '6px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: '800',
                                                        display: 'inline-block'
                                                    }}>
                                                            EXPIRED
                                                        </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                                        No items found matching <strong>"{searchName}"</strong>
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* ADD STOCK ITEM MODAL */}
            {isAddModalOpen && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                        <h3 style={{ marginTop: 0, color: '#0284c7', fontSize: '1.4rem' }}>➕ Add New Stock Item</h3>
                        <form onSubmit={handleAddSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Medicine Name:</label>
                                <input
                                    type="text"
                                    required
                                    value={newItem.name}
                                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                    placeholder="Amoxicillin 500mg"
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={labelStyle}>Stock Quantity:</label>
                                    <input
                                        type="number"
                                        min="0"
                                        required
                                        value={newItem.stockQuantity}
                                        onChange={(e) => setNewItem({ ...newItem, stockQuantity: e.target.value })}
                                        placeholder="50"
                                        style={inputStyle}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={labelStyle}>Price (LKR):</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        required
                                        value={newItem.price}
                                        onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                                        placeholder="25.00"
                                        style={inputStyle}
                                    />
                                </div>
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={labelStyle}>Expiry Date:</label>
                                <input
                                    type="date"
                                    required
                                    value={newItem.expiryDate}
                                    onChange={(e) => setNewItem({ ...newItem, expiryDate: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                <button type="button" onClick={() => setIsAddModalOpen(false)} style={cancelButtonStyle}>Cancel</button>
                                <button type="submit" style={saveButtonStyle}>Save Item</button>
                            </div>
                        </form>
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