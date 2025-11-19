import apiClient from './apiClient'

const ROUTES_PATH = '/admin/routes'

export async function fetchRoutes(filters = {}) {
  const params = {}
  const { active, from, to, limit } = filters

  if (typeof active === 'boolean') {
    params.active = active
  }
  if (from) {
    params.from = from
  }
  if (to) {
    params.to = to
  }
  if (typeof limit === 'number') {
    params.limit = limit
  }

  const { data } = await apiClient.get(ROUTES_PATH, { params })

  if ((from || to) && Array.isArray(data)) {
    return data.filter((route) => {
      const matchesFrom = from
        ? route.from?.toLowerCase() === from.toLowerCase()
        : true
      const matchesTo = to ? route.to?.toLowerCase() === to.toLowerCase() : true
      return matchesFrom && matchesTo
    })
  }

  return data
}

export async function createRoute(payload) {
  const { data } = await apiClient.post(ROUTES_PATH, payload)
  return data
}

export async function updateRoute(id, payload) {
  const { data } = await apiClient.patch(`${ROUTES_PATH}/${id}`, payload)
  return data
}

export async function deleteRoute(id) {
  const { data } = await apiClient.delete(`${ROUTES_PATH}/${id}`)
  return data
}

export async function addClosedDate(routeId, date) {
  const { data } = await apiClient.post(`${ROUTES_PATH}/${routeId}/closed-dates`, { date })
  return data
}

export async function removeClosedDate(routeId, date) {
  const { data } = await apiClient.delete(`${ROUTES_PATH}/${routeId}/closed-dates/${date}`)
  return data
}

