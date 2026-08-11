import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1B4D3E' },
    secondary: { main: '#C45C26' },
    background: {
      default: '#F3F0E8',
      paper: '#FFFBF5',
    },
  },
  typography: {
    fontFamily: '"IBM Plex Sans", "Segoe UI", sans-serif',
    h4: { fontFamily: '"IBM Plex Serif", Georgia, serif', fontWeight: 600 },
    h5: { fontFamily: '"IBM Plex Serif", Georgia, serif', fontWeight: 600 },
    h6: { fontFamily: '"IBM Plex Serif", Georgia, serif', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
})
