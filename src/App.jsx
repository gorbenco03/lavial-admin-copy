import { CssBaseline, ThemeProvider } from '@mui/material'
import { useRoutes } from 'react-router-dom'
import { useMemo } from 'react'
import routes from './routes'
import themeOptions from './theme'

function App() {
  const routing = useRoutes(routes)
  const theme = useMemo(() => themeOptions, [])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {routing}
    </ThemeProvider>
  )
}

export default App
