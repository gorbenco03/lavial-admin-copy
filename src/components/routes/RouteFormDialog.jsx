import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'

const dayOptions = [
  { value: 1, label: 'Lu' },
  { value: 2, label: 'Ma' },
  { value: 3, label: 'Mi' },
  { value: 4, label: 'Joi' },
  { value: 5, label: 'Vi' },
  { value: 6, label: 'Sâ' },
  { value: 0, label: 'Du' },
]

const defaultValues = {
  from: '',
  to: '',
  basePrice: '',
  currency: 'RON',
  departureTime: '',
  arrivalTime: '',
  fromStation: '',
  toStation: '',
  active: true,
  availableDays: [],
  studentDiscount: 0,
}

function RouteFormDialog({ open, onClose, onSubmit, initialValues, isSubmitting }) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues,
  })

  useEffect(() => {
    reset({
      ...defaultValues,
      ...initialValues,
      availableDays: initialValues?.availableDays ?? [],
      basePrice: initialValues?.basePrice ?? '',
      studentDiscount: initialValues?.studentDiscount ?? 0,
    })
  }, [initialValues, reset])

  const handleFormSubmit = handleSubmit((values) => {
    const payload = {
      ...values,
      basePrice: Number(values.basePrice),
      studentDiscount: Number(values.studentDiscount) || 0,
      availableDays: values.availableDays?.length ? values.availableDays.sort((a, b) => a - b) : [],
    }
    onSubmit(payload)
  })

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{initialValues ? 'Editează ruta' : 'Adaugă rută nouă'}</DialogTitle>
      <DialogContent dividers>
        <Box component="form" sx={{ mt: 1 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="from"
                control={control}
                rules={{ required: 'Câmp obligatoriu' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Oraș plecare"
                    fullWidth
                    required
                    error={Boolean(errors.from)}
                    helperText={errors.from?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="to"
                control={control}
                rules={{ required: 'Câmp obligatoriu' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Oraș destinație"
                    fullWidth
                    required
                    error={Boolean(errors.to)}
                    helperText={errors.to?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="fromStation"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Stație plecare" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="toStation"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Stație destinație" fullWidth />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Controller
                name="departureTime"
                control={control}
                rules={{ required: 'Selectează ora plecării' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="time"
                    label="Ora plecare"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    required
                    error={Boolean(errors.departureTime)}
                    helperText={errors.departureTime?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="arrivalTime"
                control={control}
                rules={{ required: 'Selectează ora sosirii' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="time"
                    label="Ora sosire"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    required
                    error={Boolean(errors.arrivalTime)}
                    helperText={errors.arrivalTime?.message}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <Controller
                name="basePrice"
                control={control}
                rules={{ required: 'Introduce prețul de bază' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label="Preț de bază"
                    fullWidth
                    required
                    error={Boolean(errors.basePrice)}
                    helperText={errors.basePrice?.message}
                    inputProps={{ min: 0, step: 0.5 }}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Controller
                name="currency"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Monedă" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <Controller
                name="studentDiscount"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    label="Reducere studenți (%)"
                    fullWidth
                    inputProps={{ min: 0, max: 100, step: 1 }}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Zile disponibile
              </Typography>
              <Controller
                name="availableDays"
                control={control}
                render={({ field: { value, onChange } }) => (
                  <ToggleButtonGroup
                    value={value}
                    onChange={(_, newValue) => onChange(newValue)}
                    aria-label="Zile disponibile"
                    size="small"
                    sx={{ flexWrap: 'wrap' }}
                  >
                    {dayOptions.map((day) => (
                      <ToggleButton key={day.value} value={day.value} sx={{ width: 52 }}>
                        {day.label}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                )}
              />
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                Dacă nu selectezi nimic, ruta va fi disponibilă în fiecare zi.
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Controller
                name="active"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Switch {...field} checked={field.value} />}
                    label="Rută activă"
                  />
                )}
              />
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          Anulează
        </Button>
        <Button onClick={handleFormSubmit} variant="contained" disabled={isSubmitting}>
          {isSubmitting ? 'Se salvează...' : 'Salvează'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default RouteFormDialog

