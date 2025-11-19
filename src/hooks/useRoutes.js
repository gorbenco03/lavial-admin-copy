import { useQuery } from '@tanstack/react-query'
import { fetchRoutes } from '../services/routesService'

export const ROUTES_QUERY_KEY = 'routes'

export default function useRoutes(filters = {}, options = {}) {
  return useQuery({
    queryKey: [ROUTES_QUERY_KEY, filters],
    queryFn: () => fetchRoutes(filters),
    keepPreviousData: true,
    ...options,
  })
}

