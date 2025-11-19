import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import RefreshIcon from '@mui/icons-material/Refresh'
import SearchIcon from '@mui/icons-material/Search'
import EventIcon from '@mui/icons-material/Event'
import CloseIcon from '@mui/icons-material/Close'
import dayjs from 'dayjs'
import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import useBookings from '../hooks/useBookings'
import StatusChip from '../components/status/StatusChip.jsx'

const STATUS_OPTIONS = [
  { value: 'toate', label: 'Toate' },
  { value: 'paid', label: 'Plătite' },
  { value: 'cancelled', label: 'Anulate' },
]

const ALLOWED_STATUSES = ['paid', 'cancelled']
const STATUS_VALUES = STATUS_OPTIONS.map((option) => option.value)

function BookingsPage() {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const [searchParams, setSearchParams] = useSearchParams()

  const rawStatus = searchParams.get('status')
  const status = STATUS_VALUES.includes(rawStatus) ? rawStatus : 'toate'
  const query = (searchParams.get('q') || '').trim()
  const travelDate = searchParams.get('travelDate') || ''

  useEffect(() => {
    if (rawStatus && !STATUS_VALUES.includes(rawStatus)) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('status')
      setSearchParams(nextParams, { replace: true })
    }
  }, [rawStatus, searchParams, setSearchParams])

  const filters = useMemo(() => ({ status }), [status])
  const { data, isLoading, isError, error, refetch, isFetching } = useBookings(filters)

  const bookings = useMemo(() => {
    const allBookings = data ?? []
    const byStatus = allBookings.filter((booking) =>
      ALLOWED_STATUSES.includes((booking.status || '').toLowerCase()),
    )

    const normalizedQuery = query.toLowerCase()
    const byQuery = normalizedQuery
      ? byStatus.filter((booking) => {
          const passenger = booking.passenger || {}
          const name = passenger.name || ''
          const surname = passenger.surname || ''
          const fullName = `${name} ${surname}`.trim()
          const email = passenger.email || ''
          const phone = passenger.phone || ''
          const bookingId = booking.bookingId || booking.code || booking.reference || ''

          const haystack = [name, surname, fullName, email, phone, bookingId]
            .filter(Boolean)
            .map((value) => value.toLowerCase())

          return haystack.some((value) => value.includes(normalizedQuery))
        })
      : byStatus

    if (!travelDate) {
      return byQuery
    }

    return byQuery.filter((booking) => {
      const bookingDate =
        booking.date || booking.travelDate || booking.departureDate || booking.createdAt || null
      if (!bookingDate) {
        return false
      }
      return dayjs(bookingDate).isSame(dayjs(travelDate), 'day')
    })
  }, [data, query, travelDate])

  const summary = useMemo(() => {
    const base = {
      total: bookings.length,
      paid: 0,
      cancelled: 0,
      totalAmount: 0,
      currency: bookings[0]?.currency || bookings[0]?.total?.currency || 'RON',
    }

    return bookings.reduce((acc, booking) => {
      const bookingStatus = booking.status?.toLowerCase()
      if (bookingStatus && acc[bookingStatus] !== undefined) {
        acc[bookingStatus] += 1
      }

      const amount = Number(booking.totalAmount ?? booking.amount ?? booking.total ?? booking.subtotal ?? 0)
      if (!Number.isNaN(amount)) {
        acc.totalAmount += amount
      }
      return acc
    }, base)
  }, [bookings])

  const handleStatusChange = (_, newStatus) => {
    if (!newStatus) return
    const nextParams = new URLSearchParams(searchParams)
    if (newStatus === 'toate') {
      nextParams.delete('status')
    } else {
      nextParams.set('status', newStatus)
    }
    setSearchParams(nextParams, { replace: true })
  }

  const handleSearchChange = (event) => {
    const value = event.target.value
    const nextParams = new URLSearchParams(searchParams)
    if (value.trim()) {
      nextParams.set('q', value)
    } else {
      nextParams.delete('q')
    }
    setSearchParams(nextParams, { replace: true })
  }

  const handleClearSearch = () => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('q')
    setSearchParams(nextParams, { replace: true })
  }

  const handleDateChange = (event) => {
    const value = event.target.value
    const nextParams = new URLSearchParams(searchParams)
    if (value) {
      nextParams.set('travelDate', value)
    } else {
      nextParams.delete('travelDate')
    }
    setSearchParams(nextParams, { replace: true })
  }

  const handleClearDate = () => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('travelDate')
    setSearchParams(nextParams, { replace: true })
  }

  return (
    <Stack spacing={3}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h4" gutterBottom>
          Rezervări
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Monitorizează rezervările clienților și răspunde rapid la modificări de status.
        </Typography>
      </Box>

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', lg: 'row' }} spacing={2} alignItems={{ lg: 'center' }}>
              <ToggleButtonGroup
                exclusive
                color="primary"
                size="small"
                value={status}
                onChange={handleStatusChange}
                aria-label="Filtrează după status"
                sx={{ flexWrap: 'wrap' }}
              >
                {STATUS_OPTIONS.map((option) => (
                  <ToggleButton key={option.value} value={option.value} sx={{ textTransform: 'none' }}>
                    {option.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>

              <Box sx={{ flexGrow: 1 }} />

              <Button
                variant="outlined"
                startIcon={isFetching ? <CircularProgress size={16} /> : <RefreshIcon />}
                onClick={() => refetch()}
                disabled={isFetching}
                sx={{ alignSelf: { xs: 'stretch', lg: 'auto' } }}
              >
                Reîncarcă
              </Button>
            </Stack>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
              <TextField
                fullWidth
                label="Caută pasager"
                placeholder="Nume, prenume, email, telefon"
                value={query}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: query ? (
                    <InputAdornment position="end">
                      <IconButton size="small" edge="end" onClick={handleClearSearch} aria-label="Șterge căutarea">
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
              />

              <TextField
                type="date"
                label="Data plecării"
                value={travelDate}
                onChange={handleDateChange}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EventIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: travelDate ? (
                    <InputAdornment position="end">
                      <IconButton size="small" edge="end" onClick={handleClearDate} aria-label="Șterge data selectată">
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={{ width: { xs: '100%', md: 220 } }}
              />
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Total rezervări" value={summary.total} accent="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Plătite" value={summary.paid} accent="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard label="Anulate" value={summary.cancelled} accent="error" />
        </Grid>
      </Grid>

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">Lista rezervărilor</Typography>
            <Divider />

            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress />
              </Box>
            ) : isError ? (
              <Alert severity="error">{error.message}</Alert>
            ) : bookings.length === 0 ? (
              <Alert severity="info">Nu există rezervări pentru criteriile selectate.</Alert>
            ) : isDesktop ? (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Cod rezervare</TableCell>
                      <TableCell>Pasager</TableCell>
                      <TableCell>Rută</TableCell>
                      <TableCell>Data călătoriei</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell align="right">Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {bookings.map((booking) => (
                      <TableRow hover key={booking.id || booking._id || booking.bookingId || booking.code}>
                        <TableCell>{booking.bookingId || booking.code || booking.reference || '-'}</TableCell>
                        <TableCell>
                          <Typography fontWeight={500}>
                            {booking.passenger?.name}
                            {booking.passenger?.surname ? ` ${booking.passenger?.surname}` : ''}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {booking.passenger?.phone || booking.passenger?.email || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography fontWeight={500}>
                            {formatRoute(booking)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {formatSchedule(booking)}
                          </Typography>
                        </TableCell>
                        <TableCell>{formatTravelDate(booking)}</TableCell>
                        <TableCell align="right">
                          {new Intl.NumberFormat('ro-RO', {
                            style: 'currency',
                            currency: booking.currency || summary.currency || 'RON',
                          }).format(booking.totalAmount ?? booking.amount ?? booking.total ?? booking.subtotal ?? 0)}
                        </TableCell>
                        <TableCell align="right">
                          <StatusChip status={booking.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Stack spacing={2}>
                {bookings.map((booking) => (
                  <Card variant="outlined" key={booking.id || booking._id || booking.bookingId || booking.code}>
                    <CardContent>
                      <Stack spacing={1.5}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="subtitle1" fontWeight={600}>
                            {booking.passenger?.name}
                            {booking.passenger?.surname ? ` ${booking.passenger?.surname}` : ''}
                            {!booking.passenger?.name && (booking.bookingId || booking.code || 'Rezervare')}
                          </Typography>
                          <StatusChip status={booking.status} size="small" />
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {booking.passenger?.phone || booking.passenger?.email || 'Contact indisponibil'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatRoute(booking)} ({formatSchedule(booking)})
                        </Typography>
                        <Typography variant="body2">Data călătoriei: {formatTravelDate(booking)}</Typography>
                        <Typography variant="body1" fontWeight={600}>
                          {new Intl.NumberFormat('ro-RO', {
                            style: 'currency',
                            currency: booking.currency || summary.currency || 'RON',
                          }).format(booking.totalAmount ?? booking.amount ?? booking.total ?? booking.subtotal ?? 0)}
                        </Typography>
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}

function StatCard({ label, value, accent }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="subtitle2" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="h5" sx={{ mt: 1 }} color={`${accent}.main`}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  )
}

function formatRoute(booking) {
  const from = booking.route?.from || booking.from
  const to = booking.route?.to || booking.to
  if (from && to) {
    return `${from} → ${to}`
  }
  return booking.route?.name || 'Rută necunoscută'
}

function formatSchedule(booking) {
  const departure = booking.route?.departureTime || booking.departureTime
  const arrival = booking.route?.arrivalTime || booking.arrivalTime
  if (departure || arrival) {
    return `${departure ?? '--:--'} - ${arrival ?? '--:--'}`
  }
  if (booking.date) {
    return dayjs(booking.date).format('DD MMM YYYY')
  }
  return 'Orar indisponibil'
}

function formatTravelDate(booking) {
  if (booking.date) {
    return dayjs(booking.date).format('DD MMM YYYY')
  }
  if (booking.createdAt) {
    return dayjs(booking.createdAt).format('DD MMM YYYY')
  }
  return '-'
}

export default BookingsPage

