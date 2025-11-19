import { useQuery } from '@tanstack/react-query'
import { fetchCities } from '../services/locationService'

const CITIES_QUERY_KEY = 'cities'

export default function useCities() {
  return useQuery({
    queryKey: [CITIES_QUERY_KEY],
    queryFn: fetchCities,
    staleTime: 5 * 60 * 1000,
  })
}

export { CITIES_QUERY_KEY }

