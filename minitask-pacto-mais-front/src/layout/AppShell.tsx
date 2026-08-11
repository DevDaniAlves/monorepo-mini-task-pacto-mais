import { Link as RouterLink, Outlet, useNavigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { useAuth } from '@/auth/AuthContext'

export function AppShell() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  function onLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" color="primary" elevation={0}>
        <Toolbar sx={{ gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="h6" sx={{ flexGrow: 1, fontFamily: '"IBM Plex Serif", Georgia, serif' }}>
            Mini Task
          </Typography>
          <Button color="inherit" component={RouterLink} to="/">
            Kanban
          </Button>
          {isAdmin ? (
            <Button color="inherit" component={RouterLink} to="/admin">
              Admin
            </Button>
          ) : null}
          <Button color="inherit" component={RouterLink} to="/profile">
            Perfil
          </Button>
          <Typography variant="body2" sx={{ opacity: 0.85, mx: 1 }}>
            {user?.name}
          </Typography>
          <Button color="inherit" variant="outlined" onClick={onLogout} sx={{ borderColor: 'rgba(255,255,255,0.4)' }}>
            Sair
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth={false} sx={{ py: 3, px: { xs: 2, md: 3 } }}>
        <Outlet />
      </Container>
    </Box>
  )
}
