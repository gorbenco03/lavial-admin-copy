import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSnackbar } from 'notistack'
import { createRoute, updateRoute, deleteRoute } from '../services/routesService'
import { ROUTES_QUERY_KEY } from './useRoutes'

export function useCreateRoute() {
  const queryClient = useQueryClient()
  const { enqueueSnackbar } = useSnackbar()
  return useMutation({
    mutationFn: (payload) => createRoute(payload),
    onSuccess: () => {
      enqueueSnackbar('Rută creată cu succes.', { variant: 'success' })
      queryClient.invalidateQueries({ queryKey: [ROUTES_QUERY_KEY] })
    },
    onError: (error) => {
      enqueueSnackbar(error.message || 'Nu am putut crea ruta.', { variant: 'error' })
    },
  })
}

export function useUpdateRoute() {
  const queryClient = useQueryClient()
  const { enqueueSnackbar } = useSnackbar()
  return useMutation({
    mutationFn: ({ id, payload }) => updateRoute(id, payload),
    onSuccess: () => {
      enqueueSnackbar('Rută actualizată cu succes.', { variant: 'success' })
      queryClient.invalidateQueries({ queryKey: [ROUTES_QUERY_KEY] })
    },
    onError: (error) => {
      enqueueSnackbar(error.message || 'Nu am putut actualiza ruta.', { variant: 'error' })
    },
  })
}

export function useDeleteRoute() {
  const queryClient = useQueryClient()
  const { enqueueSnackbar } = useSnackbar()
  return useMutation({
    mutationFn: (id) => deleteRoute(id),
    onSuccess: () => {
      enqueueSnackbar('Rută ștearsă cu succes.', { variant: 'success' })
      queryClient.invalidateQueries({ queryKey: [ROUTES_QUERY_KEY] })
    },
    onError: (error) => {
      enqueueSnackbar(error.message || 'Nu am putut șterge ruta.', { variant: 'error' })
    },
  })
}

