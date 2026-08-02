import React, { useState, useEffect } from 'react';

const API_BASE_URL = '/api/v1/rooms';

const DEPARTMENTS = [
    'Cardiology',
    'Neurology',
    'Pediatrics',
    'Orthopedics',
    'Emergency',
    'General Medicine'
];

export default function DepartmentRooms() {
    const [rooms, setRooms] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Create Form State with empty initial dropdown selections
    const [formData, setFormData] = useState({
        roomNumber: '',
        type: '',
        department: '',
        status: ''
    });

    // Edit Modal State
    const [editingRoom, setEditingRoom] = useState(null);

    // 1. READ: Fetch all rooms
    useEffect(() => {
        let isMounted = true;

        const fetchRooms = async () => {
            try {
                // Mock data for initial rendering
                const mockData = [
                    { id: 101, roomNumber: '101-A', type: 'ICU', department: 'Cardiology', status: 'AVAILABLE' },
                    { id: 102, roomNumber: '204-B', type: 'General', department: 'Pediatrics', status: 'OCCUPIED' },
                    { id: 103, roomNumber: '305-C', type: 'Private Suite', department: 'Neurology', status: 'AVAILABLE' },
                ];

                if (isMounted) {
                    setRooms(mockData);
                }
            } catch (error) {
                console.error('Error fetching rooms:', error);
                if (isMounted) setRooms([]);
            }
        };

        fetchRooms();

        return () => {
            isMounted = false;
        };
    }, []);

    // 2. CREATE: Submit new room
    const handleCreateSubmit = (e) => {
        e.preventDefault();
        try {
            const newRoom = { id: Date.now(), ...formData };
            setRooms((prev) => [...prev, newRoom]);
            // Reset form back to empty initial values
            setFormData({ roomNumber: '', type: '', department: '', status: '' });
        } catch (error) {
            console.error('Error creating room:', error);
        }
    };

    // 3. UPDATE: Submit pre-filled edited room
    const handleUpdateSubmit = (e) => {
        e.preventDefault();
        try {
            setRooms((prev) =>
                prev.map((room) => (room.id === editingRoom.id ? editingRoom : room))
            );
            setEditingRoom(null);
        } catch (error) {
            console.error('Error updating room:', error);
        }
    };

    // 4. DELETE: Direct delete button
    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this room?')) {
            try {
                setRooms((prev) => prev.filter((room) => room.id !== id));
            } catch (error) {
                console.error('Error deleting room:', error);
            }
        }
    };

    // Safe filter check for instant search
    const filteredRooms = Array.isArray(rooms)
        ? rooms.filter(
              (room) =>
                  room.roomNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  room.department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  room.type?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : [];

    return (
        /* VIBRANT PAGE BACKGROUND */
        <div
            style={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #e0f2fe 0%, #f0fdf4 50%, #fae8ff 100%)',
                padding: '2rem 1rem',
                fontFamily: 'Segoe UI, -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
                color: '#1e293b'
            }}
        >
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <h2
                    style={{
                        fontSize: '2rem',
                        fontWeight: '800',
                        color: '#0f172a',
                        marginBottom: '1.5rem',
                        background: 'linear-gradient(90deg, #0284c7, #16a34a, #9333ea)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        display: 'inline-block'
                    }}
                >
                    🏥 Department & Room Management
                </h2>

                {/* CREATE FORM - Teal / Green Colored Box */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                        padding: '1.75rem',
                        borderRadius: '16px',
                        marginBottom: '2rem',
                        border: '2px solid #a7f3d0',
                        boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.15)'
                    }}
                >
                    <h3
                        style={{
                            marginTop: 0,
                            color: '#047857',
                            fontSize: '1.3rem',
                            fontWeight: '700',
                            marginBottom: '1.25rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        ➕ Add New Department Room
                    </h3>
                    <form onSubmit={handleCreateSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#065f46', fontSize: '0.9rem' }}>
                                    Room Number:
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. 101-A"
                                    value={formData.roomNumber}
                                    onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #6ee7b7', backgroundColor: '#ffffff', color: '#0f172a', outline: 'none', boxSizing: 'border-box' }}
                                    required
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#065f46', fontSize: '0.9rem' }}>
                                    Room Type:
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. ICU, General, VIP"
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #6ee7b7', backgroundColor: '#ffffff', color: '#0f172a', outline: 'none', boxSizing: 'border-box' }}
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                            <div>
                                <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#065f46', fontSize: '0.9rem' }}>
                                    Department:
                                </label>
                                <select
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #6ee7b7', backgroundColor: '#ffffff', color: formData.department ? '#0f172a' : '#64748b', outline: 'none', boxSizing: 'border-box' }}
                                    required
                                >
                                    <option value="" disabled style={{ backgroundColor: '#ffffff', color: '#94a3b8' }}>
                                        -- Select Department --
                                    </option>
                                    {DEPARTMENTS.map((dept) => (
                                        <option key={dept} value={dept} style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>
                                            {dept}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#065f46', fontSize: '0.9rem' }}>
                                    Initial Status:
                                </label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #6ee7b7', backgroundColor: '#ffffff', color: formData.status ? '#0f172a' : '#64748b', outline: 'none', boxSizing: 'border-box' }}
                                    required
                                >
                                    <option value="" disabled style={{ backgroundColor: '#ffffff', color: '#94a3b8' }}>
                                        -- Select Status --
                                    </option>
                                    <option value="AVAILABLE" style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>AVAILABLE</option>
                                    <option value="OCCUPIED" style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>OCCUPIED</option>
                                </select>
                            </div>
                        </div>

                        <button
                            type="submit"
                            style={{
                                padding: '0.75rem 1.5rem',
                                backgroundColor: '#059669',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '700',
                                fontSize: '0.95rem',
                                boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)'
                            }}
                        >
                            Save Room
                        </button>
                    </form>
                </div>

                {/* READ TABLE & SEARCH - Sky Blue Colored Box */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                        padding: '1.75rem',
                        borderRadius: '16px',
                        border: '2px solid #bae6fd',
                        boxShadow: '0 10px 25px -5px rgba(14, 165, 233, 0.15)'
                    }}
                >
                    <h3 style={{ marginTop: 0, color: '#0369a1', fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem' }}>
                        📋 Room Directory
                    </h3>

                    <input
                        type="text"
                        placeholder="🔍 Search by room number, department, or type..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.85rem 1rem',
                            marginBottom: '1.25rem',
                            borderRadius: '10px',
                            border: '2px solid #7dd3fc',
                            backgroundColor: '#ffffff',
                            color: '#0f172a',
                            boxSizing: 'border-box',
                            fontSize: '0.95rem',
                            outline: 'none'
                        }}
                    />

                    <div style={{ overflowX: 'auto', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#0284c7', color: '#ffffff' }}>
                                    <th style={{ padding: '0.9rem 1rem', fontWeight: '700', borderTopLeftRadius: '12px' }}>Room No.</th>
                                    <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Type</th>
                                    <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Department</th>
                                    <th style={{ padding: '0.9rem 1rem', fontWeight: '700' }}>Status</th>
                                    <th style={{ padding: '0.9rem 1rem', fontWeight: '700', width: '150px', borderTopRightRadius: '12px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRooms.length > 0 ? (
                                    filteredRooms.map((room, index) => (
                                        <tr key={room.id} style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                            <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>{room.roomNumber}</td>
                                            <td style={{ padding: '0.85rem 1rem', color: '#334155' }}>{room.type}</td>
                                            <td style={{ padding: '0.85rem 1rem', color: '#334155' }}>{room.department}</td>
                                            <td style={{ padding: '0.85rem 1rem' }}>
                                                <span
                                                    style={{
                                                        padding: '0.3rem 0.75rem',
                                                        borderRadius: '9999px',
                                                        fontSize: '0.8rem',
                                                        fontWeight: '700',
                                                        backgroundColor: room.status === 'AVAILABLE' ? '#dcfce7' : '#ffedd5',
                                                        color: room.status === 'AVAILABLE' ? '#15803d' : '#c2410c'
                                                    }}
                                                >
                                                    {room.status}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.85rem 1rem' }}>
                                                <button
                                                    onClick={() => setEditingRoom(room)}
                                                    style={{
                                                        marginRight: '0.4rem',
                                                        padding: '0.45rem 0.8rem',
                                                        backgroundColor: '#d97706',
                                                        color: '#ffffff',
                                                        border: 'none',
                                                        borderRadius: '6px',
                                                        cursor: 'pointer',
                                                        fontWeight: '700',
                                                        fontSize: '0.85rem',
                                                        boxShadow: '0 2px 4px rgba(217, 119, 6, 0.25)'
                                                    }}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(room.id)}
                                                    style={{
                                                        padding: '0.45rem 0.8rem',
                                                        backgroundColor: '#dc2626',
                                                        color: '#ffffff',
                                                        border: 'none',
                                                        borderRadius: '6px',
                                                        cursor: 'pointer',
                                                        fontWeight: '700',
                                                        fontSize: '0.85rem',
                                                        boxShadow: '0 2px 4px rgba(220, 38, 38, 0.25)'
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#64748b', backgroundColor: '#ffffff' }}>
                                            No room records found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* EDIT MODAL - Purple Accent Box */}
                {editingRoom && (
                    <div
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgba(15, 23, 42, 0.7)',
                            backdropFilter: 'blur(5px)',
                            display: 'flex',
                            justify: 'center',
                            alignItems: 'center',
                            zIndex: 1000
                        }}
                    >
                        <div
                            style={{
                                background: 'linear-gradient(135deg, #ffffff 0%, #faf5ff 100%)',
                                padding: '2rem',
                                borderRadius: '16px',
                                width: '500px',
                                maxWidth: '90%',
                                border: '2px solid #e9d5ff',
                                boxShadow: '0 25px 50px -12px rgba(147, 51, 234, 0.25)'
                            }}
                        >
                            <h3 style={{ marginTop: 0, color: '#7e22ce', fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem' }}>
                                ✏️ Edit Room Details
                            </h3>
                            <form onSubmit={handleUpdateSubmit}>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#6b21a8', fontSize: '0.9rem' }}>
                                        Room Number:
                                    </label>
                                    <input
                                        type="text"
                                        value={editingRoom.roomNumber}
                                        onChange={(e) => setEditingRoom({ ...editingRoom, roomNumber: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #c084fc', backgroundColor: '#ffffff', color: '#0f172a', outline: 'none', boxSizing: 'border-box' }}
                                        required
                                    />
                                </div>

                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#6b21a8', fontSize: '0.9rem' }}>
                                        Room Type:
                                    </label>
                                    <input
                                        type="text"
                                        value={editingRoom.type}
                                        onChange={(e) => setEditingRoom({ ...editingRoom, type: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #c084fc', backgroundColor: '#ffffff', color: '#0f172a', outline: 'none', boxSizing: 'border-box' }}
                                        required
                                    />
                                </div>

                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#6b21a8', fontSize: '0.9rem' }}>
                                        Department:
                                    </label>
                                    <select
                                        value={editingRoom.department}
                                        onChange={(e) => setEditingRoom({ ...editingRoom, department: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #c084fc', backgroundColor: '#ffffff', color: '#0f172a', outline: 'none', boxSizing: 'border-box' }}
                                        required
                                    >
                                        <option value="" disabled style={{ backgroundColor: '#ffffff', color: '#94a3b8' }}>
                                            -- Select Department --
                                        </option>
                                        {DEPARTMENTS.map((dept) => (
                                            <option key={dept} value={dept} style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>
                                                {dept}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ marginBottom: '1.25rem' }}>
                                    <label style={{ display: 'block', fontWeight: '700', marginBottom: '0.5rem', color: '#6b21a8', fontSize: '0.9rem' }}>
                                        Status:
                                    </label>
                                    <select
                                        value={editingRoom.status}
                                        onChange={(e) => setEditingRoom({ ...editingRoom, status: e.target.value })}
                                        style={{ width: '100%', padding: '0.75rem 0.9rem', borderRadius: '8px', border: '1px solid #c084fc', backgroundColor: '#ffffff', color: '#0f172a', outline: 'none', boxSizing: 'border-box' }}
                                        required
                                    >
                                        <option value="" disabled style={{ backgroundColor: '#ffffff', color: '#94a3b8' }}>
                                            -- Select Status --
                                        </option>
                                        <option value="AVAILABLE" style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>AVAILABLE</option>
                                        <option value="OCCUPIED" style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>OCCUPIED</option>
                                    </select>
                                </div>

                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                    <button
                                        type="button"
                                        onClick={() => setEditingRoom(null)}
                                        style={{ padding: '0.65rem 1.25rem', backgroundColor: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        style={{ padding: '0.65rem 1.25rem', backgroundColor: '#9333ea', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', boxShadow: '0 4px 12px rgba(147, 51, 234, 0.3)' }}
                                    >
                                        Update Room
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