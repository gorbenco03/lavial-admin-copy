import {
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import RouteIcon from '@mui/icons-material/AltRoute'
import { NavLink } from 'react-router-dom'

const navItems = [
  {
    label: 'Rezervări',
    to: '/rezervari',
    icon: <CalendarMonthIcon fontSize="small" />,
  },
  {
    label: 'Rute',
    to: '/rute',
    icon: <RouteIcon fontSize="small" />,
  },
]

function Sidebar({ onNavigate = () => {} }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 3 }}>
        <Typography variant="subtitle2" sx={{ color: 'text.secondary', textTransform: 'uppercase' }}>
          Administrare
        </Typography>
      </Box>
      <Divider />
      <List sx={{ flexGrow: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.to}
            component={NavLink}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) => (isActive ? 'active' : undefined)}
            sx={{
              mx: 1,
              borderRadius: 2,
              '&.active': {
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '& .MuiListItemIcon-root': {
                  color: 'primary.contrastText',
                },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  )
}

export default Sidebar

