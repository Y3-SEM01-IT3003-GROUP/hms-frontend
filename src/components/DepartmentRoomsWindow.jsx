import { useEffect, useState } from 'react'
import axios from 'axios'
import { ROOM_STATUSES, statusToClass, statusLabel } from '../constants/statuses'

const getAuthHeaders = () => {
  const token =
    localStorage.getItem('accessToken') ||
    sessionStorage.getItem('accessToken') ||
    localStorage.getItem('access_token') ||
    sessionStorage.getItem('access_token')

  return token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : {}
}

function DepartmentRoomsWindow() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    roomId: '',
    roomNumber: '',
    department: '',
    capacity: '',
    status: 'AVAILABLE',
  })
  const [editingId, setEditingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchRooms = async () => {
    try {
      const response = await axios.get('/api/v1/rooms', getAuthHeaders())
      setRooms(response.data)
    } catch (err) {
      setError('Unable to load department rooms from the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRooms()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        ...(form.roomId ? { roomId: form.roomId } : {}),
        roomNumber: form.roomNumber,
        department: form.department,
        capacity: Number(form.capacity),
        availableBeds: Number(form.capacity),
        status: form.status,
      }

      if (editingId) {
        await axios.put(`/api/v1/rooms/${editingId}`, payload, getAuthHeaders())
        setActionMessage('Room updated successfully.')
      } else {
        await axios.post('/api/v1/rooms', payload, getAuthHeaders())
        setActionMessage('Room created successfully.')
      }

      setForm({
        roomId: '',
        roomNumber: '',
        department: '',
        capacity: '',
        status: 'AVAILABLE',
      })
      setEditingId(null)
      fetchRooms()
    } catch (err) {
      setActionMessage('Unable to save room.')
    }
  }

  const handleEdit = (room) => {
    setEditingId(room.roomId)
    setForm({
      roomId: room.roomId || '',
      roomNumber: room.roomNumber || '',
      department: room.department || '',
      capacity: room.capacity ?? '',
      status: room.status || 'AVAILABLE',
    })
  }

  const handleDelete = async (roomId) => {
    try {
      await axios.delete(`/api/v1/rooms/${roomId}`, getAuthHeaders())
      setActionMessage('Room deleted successfully.')
      fetchRooms()
    } catch (err) {
      setActionMessage('Unable to delete room.')
    }
  }

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Department Rooms</h3>
          <p>Manage room allocation and occupancy across departments.</p>
        </div>
      </div>

      <form className="crud-form" onSubmit={handleSubmit}>
        <input
          placeholder="Room ID"
          value={form.roomId}
          readOnly={Boolean(editingId)}
          onChange={(event) => setForm({ ...form, roomId: event.target.value })}
        />
        <input
          placeholder="Room Number"
          value={form.roomNumber}
          onChange={(event) => setForm({ ...form, roomNumber: event.target.value })}
          required
        />
        <input
          placeholder="Department"
          value={form.department}
          onChange={(event) => setForm({ ...form, department: event.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Capacity"
          value={form.capacity}
          onChange={(event) => setForm({ ...form, capacity: event.target.value })}
          required
        />
        <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} required>
          {ROOM_STATUSES.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>
        <button type="submit" className="secondary-button">
          {editingId ? 'Update' : 'Create'}
        </button>
        {editingId ? (
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              setEditingId(null)
              setForm({
                roomId: '',
                roomNumber: '',
                department: '',
                capacity: '',
                status: 'AVAILABLE',
              })
            }}
          >
            Cancel
          </button>
        ) : null}
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading department rooms...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Room ID</th>
                <th>Room Number</th>
                <th>Department</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => (
                <tr key={room.id}>
                  <td>{room.id}</td>
                  <td>{room.roomId || '-'}</td>
                  <td>{room.roomNumber || '-'}</td>
                  <td>{room.department || '-'}</td>
                  <td>{room.capacity ?? '-'}</td>
                  <td>{room.status ? <span className={`status-badge ${statusToClass(room.status)}`}>{statusLabel(room.status)}</span> : '-'}</td>
                  <td>
                    <div className="action-cell">
                      <button type="button" className="secondary-button" onClick={() => handleEdit(room)}>
                        Edit
                      </button>
                      <button type="button" className="secondary-button" onClick={() => handleDelete(room.roomId)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default DepartmentRoomsWindow
