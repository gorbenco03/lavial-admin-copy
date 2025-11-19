import apiClient from './apiClient'

const BOOKINGS_PATH = '/bookings'

export async function fetchBookings({ status }) {
  const params = {}
  if (status && status !== 'toate') {
    params.status = status
  }

  const { data } = await apiClient.get(BOOKINGS_PATH, { params })
  return data
}

