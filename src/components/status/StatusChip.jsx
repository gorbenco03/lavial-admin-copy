import { Chip } from '@mui/material'

const STATUS_MAP = {
  pending: { label: 'În așteptare', color: 'warning' },
  paid: { label: 'Plătită', color: 'success' },
  cancelled: { label: 'Anulată', color: 'default' },
  refunded: { label: 'Rambursată', color: 'info' },
}

function StatusChip({ status = 'pending', size = 'medium' }) {
  const statusConfig = STATUS_MAP[status] || {
    label: status,
    color: 'default',
  }

  return <Chip label={statusConfig.label} color={statusConfig.color} size={size} variant="filled" />
}

export default StatusChip

