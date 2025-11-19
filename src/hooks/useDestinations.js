import { useQuery } from '@tanstack/react-query'
import { fetchDestinations } from '../services/locationService'

const DESTINATIONS_QUERY_KEY = 'destinations'

export default function useDestinations(fromCity) {
  return useQuery({
    queryKey: [DESTINATIONS_QUERY_KEY, fromCity],
    queryFn: () => fetchDestinations(fromCity),
    enabled: Boolean(fromCity),
    staleTime: 5 * 60 * 1000,
  })
}

export { DESTINATIONS_QUERY_KEY }

