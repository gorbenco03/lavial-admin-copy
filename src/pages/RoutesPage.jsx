import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import RefreshIcon from '@mui/icons-material/Refresh'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import BlockIcon from '@mui/icons-material/Block'
import LockOpenIcon from '@mui/icons-material/LockOpen'
import { useEffect, useMemo, useState } from 'react'
import { useTheme } from '@mui/material/styles'
import { useMutation } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import useCities from '../hooks/useCities'
import useDestinations from '../hooks/useDestinations'
import useRouteByCities from '../hooks/useRouteByCities'
import { useCreateRoute, useDeleteRoute, useUpdateRoute } from '../hooks/useRouteMutations'
import RouteFormDialog from '../components/routes/RouteFormDialog.jsx'
import ConfirmDialog from '../components/common/ConfirmDialog.jsx'
import { addClosedDate, removeClosedDate } from '../services/routesService'

const dayNames = {
  0: 'Duminică',
  1: 'Luni',
  2: 'Marți',
  3: 'Miercuri',
  4: 'Joi',
  5: 'Vineri',
  6: 'Sâmbătă',
}

const ROUTES_ACCESS_CODE = import.meta.env.VITE_ROUTES_ACCESS_CODE || ''
const ROUTES_ACCESS_STORAGE_KEY = 'lavial-admin:routes-access'

if (!ROUTES_ACCESS_CODE) {
  console.warn('VITE_ROUTES_ACCESS_CODE environment variable is not set. Routes page access will be disabled.')
}

function RoutesPage() {
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const { enqueueSnackbar } = useSnackbar()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [accessDialogOpen, setAccessDialogOpen] = useState(true)
  const [fromCity, setFromCity] = useState('')
  const [toCity, setToCity] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [isCreateMode, setIsCreateMode] = useState(false)
  const [routeToDelete, setRouteToDelete] = useState(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !ROUTES_ACCESS_CODE) return
    const stored = window.localStorage.getItem(ROUTES_ACCESS_STORAGE_KEY)
    if (stored && stored.toLowerCase() === ROUTES_ACCESS_CODE.toLowerCase()) {
      setIsAuthorized(true)
      setAccessDialogOpen(false)
    }
  }, [])

  const {
    data: cities = [],
    isLoading: isLoadingCities,
    isError: isCitiesError,
    error: citiesError,
  } = useCities()

  const {
    data: destinations = [],
    isLoading: isLoadingDestinations,
    isFetching: isFetchingDestinations,
    isError: isDestinationsError,
    error: destinationsError,
  } = useDestinations(fromCity)

  const {
    data: selectedRoute,
    isLoading: isLoadingRoute,
    isFetching: isFetchingRoute,
    isError: isRouteError,
    error: routeError,
    refetch: refetchRoute,
  } = useRouteByCities(fromCity, toCity)

  const { mutate: createRoute, isPending: isCreating } = useCreateRoute()
  const { mutate: updateRoute, isPending: isUpdating } = useUpdateRoute()
  const { mutate: removeRoute, isPending: isDeleting } = useDeleteRoute()
  const { mutateAsync: addClosedDateAsync, isPending: isAddingClosedDate } = useMutation({
    mutationFn: ({ routeId, date }) => addClosedDate(routeId, date),
    onSuccess: () => {
      enqueueSnackbar('Ziua a fost blocată pentru această rută.', { variant: 'success' })
      refetchRoute()
    },
    onError: (error) => {
      enqueueSnackbar(error.message || 'Nu am putut bloca această zi.', { variant: 'error' })
    },
  })
  const { mutateAsync: removeClosedDateAsync, isPending: isRemovingClosedDate } = useMutation({
    mutationFn: ({ routeId, date }) => removeClosedDate(routeId, date),
    onSuccess: () => {
      enqueueSnackbar('Ziua a fost redeschisă pentru rezervări.', { variant: 'success' })
      refetchRoute()
    },
    onError: (error) => {
      enqueueSnackbar(error.message || 'Nu am putut redeschide această zi.', { variant: 'error' })
    },
  })

  useEffect(() => {
    setToCity('')
  }, [fromCity])

  const hasSelection = Boolean(fromCity && toCity)

  const handleCreate = () => {
    setIsCreateMode(true)
    setDialogOpen(true)
  }

  const handleEdit = () => {
    if (!selectedRoute) return
    setIsCreateMode(false)
    setDialogOpen(true)
  }

  const handleSubmitRoute = (payload) => {
    if (isCreateMode) {
      createRoute(
        { ...payload, from: payload.from || fromCity, to: payload.to || toCity },
        {
          onSuccess: () => {
            setDialogOpen(false)
            refetchRoute()
          },
        },
      )
      return
    }

    if (!selectedRoute) return

    updateRoute(
      { id: selectedRoute._id || selectedRoute.id, payload },
      {
        onSuccess: () => {
          setDialogOpen(false)
          refetchRoute()
        },
      },
    )
  }

  const handleDeleteRoute = () => {
    if (!selectedRoute) return
    setRouteToDelete(selectedRoute)
  }

  const handleConfirmDelete = () => {
    if (!routeToDelete) return
    removeRoute(routeToDelete._id || routeToDelete.id, {
      onSuccess: () => {
        setRouteToDelete(null)
        refetchRoute()
      },
    })
  }

  const handleAddClosedDate = async (date) => {
    if (!selectedRoute || !date) return
    await addClosedDateAsync({ routeId: selectedRoute._id || selectedRoute.id, date })
  }

  const handleRemoveClosedDate = async (date) => {
    if (!selectedRoute || !date) return
    await removeClosedDateAsync({ routeId: selectedRoute._id || selectedRoute.id, date })
  }

  const initialFormValues = useMemo(() => {
    if (isCreateMode) {
      return {
        from: fromCity || '',
        to: toCity || '',
        active: true,
        availableDays: [],
      }
    }
    return selectedRoute ?? null
  }, [isCreateMode, fromCity, toCity, selectedRoute])

  if (!isAuthorized) {
    return (
      <AccessCodeGate
        open={accessDialogOpen}
        onSuccess={() => {
          setIsAuthorized(true)
          setAccessDialogOpen(false)
        }}
      />
    )
  }

  return (
    <Stack spacing={3}>
      <Card
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: 3,
          boxShadow: '0 16px 40px rgba(15, 23, 42, 0.08)',
          bgcolor: 'background.paper',
        }}
      >
        <Stack spacing={isSmallScreen ? 2 : 3}>
          <Box>
            <Typography variant="overline" color="text.secondary">
              Administrare rute
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 600 }}>
              Configurează traseele companiei
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1.5, maxWidth: 600 }}>
              Alege punctul de plecare și destinația pentru a vizualiza ruta corespunzătoare. Poți modifica rapid
              prețurile, orarul și disponibilitatea fără să parcurgi liste lungi.
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={4}>
              <FieldCard
                title="Oraș plecare"
                description="Selectează punctul de pornire pentru călătorie."
                content={
                  <Autocomplete
                    fullWidth
                    options={cities}
                    value={fromCity || null}
                    onChange={(_, newValue) => setFromCity(newValue || '')}
                    loading={isLoadingCities}
                    noOptionsText={isCitiesError ? 'Eroare la încărcare' : 'Nu există rezultate'}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Plecare"
                        placeholder="Ex: Chișinău"
                        error={Boolean(isCitiesError)}
                        helperText={isCitiesError ? citiesError.message : ''}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {isLoadingCities ? <CircularProgress color="inherit" size={16} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                  />
                }
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <FieldCard
                title="Oraș destinație"
                description={
                  fromCity
                    ? 'Alege destinația pentru ruta selectată.'
                    : 'Selectează mai întâi orașul de plecare pentru a vedea destinațiile disponibile.'
                }
                content={
                  <Autocomplete
                    fullWidth
                    options={destinations}
                    value={toCity || null}
                    onChange={(_, newValue) => setToCity(newValue || '')}
                    loading={isLoadingDestinations || isFetchingDestinations}
                    noOptionsText={
                      isDestinationsError
                        ? 'Eroare la încărcare'
                        : fromCity
                          ? 'Nu există destinații'
                          : 'Selectează mai întâi orașul de plecare'
                    }
                    disabled={!fromCity}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Destinație"
                        placeholder="Ex: București"
                        error={Boolean(isDestinationsError)}
                        helperText={isDestinationsError ? destinationsError.message : ''}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {isLoadingDestinations || isFetchingDestinations ? (
                                <CircularProgress color="inherit" size={16} />
                              ) : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                  />
                }
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <FieldCard
                title="Acțiuni rapide"
                description="Reîncarcă datele sau creează o rută nouă pentru combinația selectată."
                content={
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1.5}
                    justifyContent="flex-start"
                    alignItems="stretch"
                  >
                    <Button
                      variant="outlined"
                      startIcon={isFetchingRoute ? <CircularProgress size={16} /> : <RefreshIcon />}
                      onClick={() => refetchRoute()}
                      disabled={!hasSelection || isFetchingRoute}
                      fullWidth
                    >
                      Reîncarcă
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={handleCreate}
                      disabled={!fromCity || !toCity}
                      fullWidth
                    >
                      {selectedRoute ? 'Înlocuiește ruta' : 'Adaugă rută'}
                    </Button>
                  </Stack>
                }
              />
            </Grid>
          </Grid>
        </Stack>
      </Card>

      {hasSelection ? (
        <Card
          sx={{
            borderRadius: 3,
            p: { xs: 2, md: 3 },
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
          }}
        >
          {isLoadingRoute ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          ) : isRouteError ? (
            <Alert severity="error">{routeError.message}</Alert>
          ) : selectedRoute ? (
            <RouteDetails
              route={selectedRoute}
              onEdit={handleEdit}
              onDelete={handleDeleteRoute}
              onAddClosedDate={handleAddClosedDate}
              onRemoveClosedDate={handleRemoveClosedDate}
              isAddingClosedDate={isAddingClosedDate}
              isRemovingClosedDate={isRemovingClosedDate}
            />
          ) : (
            <Alert severity="info">
              Nu am găsit o rută activă pentru combinația selectată. Poți crea una nouă folosind butonul de mai sus.
            </Alert>
          )}
        </Card>
      ) : (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          Selectează un oraș de plecare și o destinație pentru a începe.
        </Alert>
      )}

      <RouteFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        initialValues={initialFormValues || undefined}
        onSubmit={handleSubmitRoute}
        isSubmitting={isCreating || isUpdating}
      />

      <ConfirmDialog
        open={Boolean(routeToDelete)}
        onCancel={() => setRouteToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Ștergi ruta?"
        description={
          routeToDelete
            ? `Ești sigur că vrei să ștergi ruta ${routeToDelete.from} → ${routeToDelete.to}? Această acțiune este permanentă.`
            : ''
        }
        confirmLabel="Șterge"
      />
    </Stack>
  )
}

function RouteDetails({
  route,
  onEdit,
  onDelete,
  onAddClosedDate,
  onRemoveClosedDate,
  isAddingClosedDate,
  isRemovingClosedDate,
}) {
  const [newClosedDate, setNewClosedDate] = useState('')
  const sortedClosedDates = useMemo(() => {
    if (!Array.isArray(route.closedDates)) {
      return []
    }
    return [...route.closedDates].sort((a, b) => a.localeCompare(b))
  }, [route.closedDates])

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], [])

  const handleAddDate = async () => {
    if (!newClosedDate) return
    await onAddClosedDate(newClosedDate)
    setNewClosedDate('')
  }

  const handleRemoveDate = async (date) => {
    await onRemoveClosedDate(date)
  }

  return (
    <Stack spacing={3}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={600}>
            {route.from} → {route.to}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Ultima actualizare: {formatUpdatedAt(route.updatedAt || route.createdAt)}
          </Typography>
        </Box>
        <Chip
          label={route.active ? 'Rută activă' : 'Rută inactivă'}
          color={route.active ? 'success' : 'default'}
          size="medium"
          sx={{ fontWeight: 600 }}
        />
      </Box>

      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6}>
          <InfoCard
            title="Detalii rută"
            items={[
              ['Stație plecare', route.fromStation || '—'],
              ['Stație destinație', route.toStation || '—'],
              ['Durată călătorie', `${route.departureTime} - ${route.arrivalTime}`],
            ]}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <InfoCard
            title="Tarif și beneficii"
            items={[
              [
                'Tarif de bază',
                new Intl.NumberFormat('ro-RO', {
                  style: 'currency',
                  currency: route.currency || 'RON',
                }).format(route.basePrice ?? 0),
              ],
              ['Reducere studenți', route.studentDiscount ? `${route.studentDiscount}%` : 'Nu se oferă'],
            ]}
          />
        </Grid>
        <Grid item xs={12}>
          <InfoCard
            title="Program disponibilitate"
            items={[[`Zile`, formatDays(route.availableDays)]]}
            layout="row"
          />
        </Grid>
      </Grid>

      <Card
        variant="outlined"
        sx={{
          borderRadius: 2.5,
          borderColor: 'divider',
          boxShadow: '0 12px 32px rgba(15, 23, 42, 0.04)',
        }}
      >
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            Zile închise pentru rezervări
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Blochează temporar ruta pentru date speciale (sărbători, mentenanță). Clienții nu vor putea rezerva călătorii
            în aceste zile.
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
            <TextField
              type="date"
              label="Data închisă"
              value={newClosedDate}
              onChange={(event) => setNewClosedDate(event.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: todayIso }}
              sx={{ maxWidth: 240 }}
            />
            <Button
              variant="contained"
              color="warning"
              startIcon={isAddingClosedDate ? <CircularProgress size={18} color="inherit" /> : <BlockIcon />}
              onClick={handleAddDate}
              disabled={!newClosedDate || isAddingClosedDate}
            >
              Blochează ziua
            </Button>
          </Stack>

          <Divider sx={{ my: 1.5 }} />

          {sortedClosedDates.length === 0 ? (
            <Alert severity="success" sx={{ borderRadius: 2 }}>
              Ruta este disponibilă în fiecare zi. Adaugă mai sus datele pe care vrei să le marchezi ca indisponibile.
            </Alert>
          ) : (
            <Stack spacing={1}>
              <Typography variant="subtitle2" color="text.secondary">
                Date închise:
              </Typography>
              <Stack direction="row" flexWrap="wrap" spacing={1} rowGap={1}>
                {sortedClosedDates.map((date) => (
                  <Chip
                    key={date}
                    label={formatClosedDate(date)}
                    onDelete={() => handleRemoveDate(date)}
                    deleteIcon={
                      isRemovingClosedDate ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <LockOpenIcon fontSize="small" />
                      )
                    }
                    sx={{ fontWeight: 500 }}
                  />
                ))}
              </Stack>
            </Stack>
          )}
        </CardContent>
      </Card>

      <Card
        elevation={0}
        sx={{
          borderRadius: 2,
          bgcolor: 'background.default',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <CardContent
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            alignItems: { sm: 'center' },
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={600}>
              Administrare rapidă
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Actualizează parametrii rutei sau șterge traseul din listă.
            </Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button variant="contained" startIcon={<EditIcon />} onClick={onEdit}>
              Editează ruta
            </Button>
            <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={onDelete}>
              Șterge ruta
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}

function InfoCard({ title, items, footer, layout = 'column' }) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderRadius: 2.5,
        borderColor: 'divider',
        boxShadow: '0 12px 32px rgba(15, 23, 42, 0.04)',
      }}
    >
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          {title}
        </Typography>
        <Stack spacing={1.25}>
          {items.map(([label, value]) => (
            <Stack
              key={label}
              direction={layout === 'row' ? 'row' : 'column'}
              spacing={layout === 'row' ? 1 : 0.3}
              alignItems={layout === 'row' ? 'baseline' : 'flex-start'}
            >
              <Typography variant="body2" color="text.secondary">
                {label}
              </Typography>
              <Typography variant="body1" fontWeight={layout === 'row' ? 600 : 500}>
                {value}
              </Typography>
            </Stack>
          ))}
        </Stack>
        {footer ? <Box sx={{ mt: 1 }}>{footer}</Box> : null}
      </CardContent>
    </Card>
  )
}

function AccessCodeGate({ open, onSuccess }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!ROUTES_ACCESS_CODE) {
      setError('Codul de acces nu este configurat. Contactează administratorul.')
      return
    }
    const normalized = code.trim().toLowerCase()
    if (normalized === ROUTES_ACCESS_CODE.toLowerCase()) {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(ROUTES_ACCESS_STORAGE_KEY, ROUTES_ACCESS_CODE)
      }
      setError('')
      onSuccess()
    } else {
      setError('Cod incorect. Încearcă din nou.')
    }
  }

  return (
    <Dialog open={open} disableEscapeKeyDown onClose={() => {}} fullWidth maxWidth="xs">
      <DialogTitle>Acces restricționat</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          Pentru a gestiona rutele este necesar un cod de acces.
        </DialogContentText>
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Cod de acces"
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
              if (error) setError('')
            }}
            error={Boolean(error)}
            helperText={error || 'Introdu codul furnizat administratorilor.'}
            autoFocus
          />
          <DialogActions sx={{ px: 0, pt: 2 }}>
            <Button type="submit" variant="contained">
              Confirmă
            </Button>
          </DialogActions>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

function formatDays(days) {
  if (!days || days.length === 0) {
    return 'Disponibilă în fiecare zi'
  }
  const ordered = [...days].sort((a, b) => a - b)
  return ordered.map((day) => dayNames[day] || day).join(', ')
}

function formatClosedDate(date) {
  if (!date) return '—'
  try {
    return new Date(date).toLocaleDateString('ro-RO', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  } catch (error) {
    return date
  }
}

function formatUpdatedAt(dateValue) {
  if (!dateValue) {
    return 'necunoscută'
  }
  try {
    return new Date(dateValue).toLocaleDateString('ro-RO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch (error) {
    return 'necunoscută'
  }
}

function FieldCard({ title, description, content }) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderRadius: 2.5,
        borderColor: 'divider',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: '0 12px 32px rgba(30, 136, 229, 0.12)',
        },
      }}
    >
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box>
          <Typography variant="subtitle2" color="text.secondary" textTransform="uppercase" letterSpacing={0.6}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Box>
        {content}
      </CardContent>
    </Card>
  )
}

export default RoutesPage

