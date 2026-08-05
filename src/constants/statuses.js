export const DOCTOR_STATUSES = ['ACTIVE', 'ON_LEAVE', 'SUSPENDED', 'TERMINATED']
export const PHARMACIST_STATUSES = ['ACTIVE', 'ON_LEAVE', 'SUSPENDED', 'TERMINATED']
export const PATIENT_STATUSES = ['HOSPITALIZE', 'DISCHARGED', 'DECEASED']
export const ROOM_STATUSES = ['AVAILABLE', 'FULL', 'DECOMMISSIONED']

export const statusToClass = (status) => {
  if (!status) return 'unknown'
  return String(status).toLowerCase().replace(/_/g, '-')
}

export const statusLabel = (status) => {
  if (!status) return '-'
  return String(status).replace(/_/g, ' ').toLowerCase().replace(/(^|\s)\S/g, (t) => t.toUpperCase())
}
