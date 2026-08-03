import { useEffect, useState } from 'react'
import axios from 'axios'

const billingEndpointCandidates = ['/api/v1/billing', '/api/v1/bills', '/api/v1/transactions']

const emptyForm = {
  type: 'APPOINTMENT',
  referenceId: '',
  patientId: '',
  description: '',
  consultationFee: '',
  pharmacyFee: '',
  otherFee: '',
  totalAmount: '',
  status: 'PENDING',
  createdAt: '',
  paidAt: '',
}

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

const formatDateValue = (value) => {
  if (!value) return '-'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString()
}

const formatCurrency = (value) => {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '-'

  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
  }).format(amount)
}

const toInputValue = (value) => {
  if (!value) return ''

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toISOString().slice(0, 16)
}

const getStatusClass = (status) => {
  const normalized = (status || '').toLowerCase()

  if (normalized === 'paid' || normalized === 'completed') return 'paid'
  if (normalized === 'pending') return 'pending'
  if (normalized === 'cancelled' || normalized === 'canceled' || normalized === 'failed') {
    return 'cancelled'
  }

  return 'unknown'
}

const sumFees = (consultationFee, pharmacyFee, otherFee) => {
  const total =
    (Number(consultationFee) || 0) + (Number(pharmacyFee) || 0) + (Number(otherFee) || 0)

  return total > 0 ? String(total) : ''
}

function BillingWindow() {
  const [billingRecords, setBillingRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [apiBasePath, setApiBasePath] = useState('/api/v1/billing')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [actionMessage, setActionMessage] = useState('')

  const fetchBilling = async () => {
    let lastError = null

    for (const endpoint of billingEndpointCandidates) {
      try {
        const response = await axios.get(endpoint, getAuthHeaders())
        setBillingRecords(response.data)
        setApiBasePath(endpoint)
        setError('')
        return
      } catch (err) {
        lastError = err
      }
    }

    setError('Unable to load billing records from the backend.')
    console.error(lastError)
  }

  useEffect(() => {
    const loadBilling = async () => {
      setLoading(true)
      await fetchBilling()
      setLoading(false)
    }

    loadBilling()
  }, [])

  const updateFeeField = (field, value) => {
    setForm((current) => {
      const next = { ...current, [field]: value }
      next.totalAmount = sumFees(next.consultationFee, next.pharmacyFee, next.otherFee)
      return next
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        type: form.type,
        referenceId: Number(form.referenceId),
        patientId: Number(form.patientId),
        description: form.description,
        consultationFee: Number(form.consultationFee),
        pharmacyFee: Number(form.pharmacyFee),
        otherFee: Number(form.otherFee),
        totalAmount: Number(form.totalAmount),
        status: form.status,
        createdAt: form.createdAt ? new Date(form.createdAt).toISOString() : null,
        paidAt: form.paidAt ? new Date(form.paidAt).toISOString() : null,
      }

      if (editingId) {
        await axios.put(`${apiBasePath}/${editingId}`, payload, getAuthHeaders())
        setActionMessage('Billing record updated successfully.')
      } else {
        await axios.post(apiBasePath, payload, getAuthHeaders())
        setActionMessage('Billing record created successfully.')
      }

      setForm(emptyForm)
      setEditingId(null)
      fetchBilling()
    } catch {
      setActionMessage('Unable to save billing record.')
    }
  }

  const handleEdit = (invoice) => {
    setEditingId(invoice.id)
    setActionMessage('')
    setForm({
      type: invoice.type || 'APPOINTMENT',
      referenceId: invoice.referenceId ?? '',
      patientId: invoice.patientId ?? '',
      description: invoice.description || '',
      consultationFee: invoice.consultationFee ?? '',
      pharmacyFee: invoice.pharmacyFee ?? '',
      otherFee: invoice.otherFee ?? '',
      totalAmount: invoice.totalAmount ?? '',
      status: invoice.status || 'PENDING',
      createdAt: toInputValue(invoice.createdAt),
      paidAt: toInputValue(invoice.paidAt),
    })
  }

  const handleDelete = async (billingId) => {
    try {
      await axios.delete(`${apiBasePath}/${billingId}`, getAuthHeaders())
      setActionMessage('Billing record deleted successfully.')
      fetchBilling()
    } catch {
      setActionMessage('Unable to delete billing record.')
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setActionMessage('')
    setForm(emptyForm)
  }

  const pendingCount = billingRecords.filter(
    (invoice) => (invoice.status || '').toUpperCase() === 'PENDING',
  ).length
  const paidCount = billingRecords.filter((invoice) => {
    const status = (invoice.status || '').toUpperCase()
    return status === 'PAID' || status === 'COMPLETED'
  }).length
  const totalRevenue = billingRecords.reduce((sum, invoice) => {
    const status = (invoice.status || '').toUpperCase()
    if (status === 'PAID' || status === 'COMPLETED') {
      return sum + (Number(invoice.totalAmount) || 0)
    }
    return sum
  }, 0)
  const outstandingAmount = billingRecords.reduce((sum, invoice) => {
    if ((invoice.status || '').toUpperCase() === 'PENDING') {
      return sum + (Number(invoice.totalAmount) || 0)
    }
    return sum
  }, 0)

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Billing & Invoice</h3>
          <p>Create, review, and manage invoices and payment status.</p>
        </div>
        {editingId ? (
          <span className="header-badge">Editing #{editingId}</span>
        ) : (
          <span className="header-badge">{billingRecords.length} invoices</span>
        )}
      </div>

      {!loading && !error ? (
        <div className="billing-summary">
          <div className="billing-stat">
            <span>Outstanding</span>
            <strong>{formatCurrency(outstandingAmount)}</strong>
            <small>{pendingCount} pending</small>
          </div>
          <div className="billing-stat">
            <span>Collected</span>
            <strong>{formatCurrency(totalRevenue)}</strong>
            <small>{paidCount} paid</small>
          </div>
          <div className="billing-stat">
            <span>All invoices</span>
            <strong>{billingRecords.length}</strong>
            <small>total records</small>
          </div>
        </div>
      ) : null}

      <form className="crud-form billing-form" onSubmit={handleSubmit}>
        <h4 className="form-section-title">Invoice details</h4>
        <select
          value={form.type}
          onChange={(event) => setForm({ ...form, type: event.target.value })}
          required
          aria-label="Invoice type"
        >
          <option value="APPOINTMENT">Appointment</option>
          <option value="PHARMACY">Pharmacy</option>
          <option value="LAB">Lab</option>
          <option value="ADMISSION">Admission</option>
          <option value="OTHER">Other</option>
        </select>
        <input
          type="number"
          placeholder="Reference ID"
          value={form.referenceId}
          onChange={(event) => setForm({ ...form, referenceId: event.target.value })}
          required
        />
        <input
          type="number"
          placeholder="Patient ID"
          value={form.patientId}
          onChange={(event) => setForm({ ...form, patientId: event.target.value })}
          required
        />
        <input
          className="billing-description"
          placeholder="Description"
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
          required
        />

        <h4 className="form-section-title">Fee breakdown</h4>
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Consultation Fee"
          value={form.consultationFee}
          onChange={(event) => updateFeeField('consultationFee', event.target.value)}
          required
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Pharmacy Fee"
          value={form.pharmacyFee}
          onChange={(event) => updateFeeField('pharmacyFee', event.target.value)}
          required
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Other Fee"
          value={form.otherFee}
          onChange={(event) => updateFeeField('otherFee', event.target.value)}
          required
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Total Amount"
          value={form.totalAmount}
          onChange={(event) => setForm({ ...form, totalAmount: event.target.value })}
          required
        />

        <h4 className="form-section-title">Payment status</h4>
        <select
          value={form.status}
          onChange={(event) => setForm({ ...form, status: event.target.value })}
          required
          aria-label="Payment status"
        >
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <label className="field">
          <span>Created At</span>
          <input
            type="datetime-local"
            value={form.createdAt}
            onChange={(event) => setForm({ ...form, createdAt: event.target.value })}
          />
        </label>
        <label className="field">
          <span>Paid At</span>
          <input
            type="datetime-local"
            value={form.paidAt}
            onChange={(event) => setForm({ ...form, paidAt: event.target.value })}
          />
        </label>

        <div className="form-actions">
          <button type="submit" className="secondary-button">
            {editingId ? 'Update Invoice' : 'Create Invoice'}
          </button>
          {editingId ? (
            <button type="button" className="secondary-button" onClick={resetForm}>
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      {actionMessage ? <p className="table-state">{actionMessage}</p> : null}
      {loading && <p className="table-state">Loading billing records...</p>}
      {error && <p className="table-state error">{error}</p>}

      {!loading && !error && billingRecords.length === 0 ? (
        <p className="table-state">No billing records yet. Create an invoice to get started.</p>
      ) : null}

      {!loading && !error && billingRecords.length > 0 ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Type</th>
                <th>Reference</th>
                <th>Patient</th>
                <th>Description</th>
                <th>Consultation</th>
                <th>Pharmacy</th>
                <th>Other</th>
                <th>Total</th>
                <th>Status</th>
                <th>Created</th>
                <th>Paid</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {billingRecords.map((invoice) => (
                <tr key={invoice.id} className={editingId === invoice.id ? 'row-editing' : undefined}>
                  <td>{invoice.id}</td>
                  <td>{invoice.type || '-'}</td>
                  <td>{invoice.referenceId ?? '-'}</td>
                  <td>{invoice.patientId ?? '-'}</td>
                  <td>{invoice.description || '-'}</td>
                  <td>{formatCurrency(invoice.consultationFee)}</td>
                  <td>{formatCurrency(invoice.pharmacyFee)}</td>
                  <td>{formatCurrency(invoice.otherFee)}</td>
                  <td className="amount-cell">{formatCurrency(invoice.totalAmount)}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(invoice.status)}`}>
                      {invoice.status || '-'}
                    </span>
                  </td>
                  <td>{formatDateValue(invoice.createdAt)}</td>
                  <td>{formatDateValue(invoice.paidAt)}</td>
                  <td>
                    <div className="action-cell">
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => handleEdit(invoice)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="secondary-button danger-button"
                        onClick={() => handleDelete(invoice.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  )
}

export default BillingWindow
