import apiClient from './apiClient'

export async function fetchCities() {
  const { data } = await apiClient.get('/cities')
  return data?.cities ?? []
}

export async function fetchDestinations(fromCity) {
  if (!fromCity) {
    return []
  }
  const { data } = await apiClient.get(`/destinations/${encodeURIComponent(fromCity)}`)
  return data?.destinations ?? []
}

