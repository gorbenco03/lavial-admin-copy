import { Navigate } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout.jsx'
import BookingsPage from '../pages/BookingsPage.jsx'
import RoutesPage from '../pages/RoutesPage.jsx'

const routes = [
  {
    path: '/',
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/rezervari" replace />,
      },
      {
        path: 'rezervari',
        element: <BookingsPage />,
      },
      {
        path: 'rute',
        element: <RoutesPage />,
      },
    ],
  },
]

export default routes

