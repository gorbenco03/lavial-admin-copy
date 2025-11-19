import { useQuery } from '@tanstack/react-query'
import { fetchRoutes } from '../services/routesService'
import { ROUTES_QUERY_KEY } from './useRoutes'

export default function useRouteByCities(fromCity, toCity) {
  return useQuery({
    queryKey: [ROUTES_QUERY_KEY, 'byCities', { from: fromCity, to: toCity }],
    queryFn: async () => {
      const routes = await fetchRoutes({ from: fromCity, to: toCity })
      if (!Array.isArray(routes)) {
        return null
      }
      return (
        routes.find(
          (route) =>
            route.from?.toLowerCase() === fromCity?.toLowerCase() &&
            route.to?.toLowerCase() === toCity?.toLowerCase(),
        ) ?? null
      )
    },
    enabled: Boolean(fromCity && toCity),
    staleTime: 60 * 1000,
  })
}

