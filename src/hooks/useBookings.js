import { useQuery } from '@tanstack/react-query'
import { fetchBookings } from '../services/bookingsService'

export const BOOKINGS_QUERY_KEY = 'bookings'

export default function useBookings(filters) {
  return useQuery({
    queryKey: [BOOKINGS_QUERY_KEY, filters],
    queryFn: () => fetchBookings(filters),
    keepPreviousData: true,
  })
}

