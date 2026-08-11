import { Link as RouterLink } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type FormEvent } from 'react'
import { ApiError } from '@/api/client'
import { useAuth } from '@/auth/AuthContext'

export function LoginPage() {
  const { login, complete2fa } = useAuth()
  const [email, setEmail] = useState('admin@demo.com')
  const [password, setPassword] = useState('admin123')
  const [tempToken, setTempToken] = useState<string | null>(null)
  const [channel, setChannel] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (tempToken) {
        await complete2fa(tempToken, code.trim())
        return
      }
      const challenge = await login(email.trim(), password)
      if (challenge) {
        setTempToken(challenge.tempToken)
        setChannel(challenge.deliveryChannel)
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Falha no login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        px: 2,
        background:
          'radial-gradient(circle at 20% 20%, rgba(27,77,62,0.12), transparent 40%), radial-gradient(circle at 80% 0%, rgba(196,92,38,0.12), transparent 35%), #F3F0E8',
      }}
    >
      <Paper sx={{ width: '100%', maxWidth: 420, p: 4 }} elevation={2}>
        <Typography variant="overline" color="primary">
          Mini Task
        </Typography>
        <Typography variant="h4" gutterBottom>
          {tempToken ? 'Verificação 2FA' : 'Entrar'}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {tempToken
            ? `Código enviado via ${channel ?? 'OTP'}.`
            : 'Acesse o Kanban com sua conta.'}
        </Typography>

        <Box component="form" onSubmit={onSubmit}>
          <Stack spacing={2}>
            {!tempToken ? (
              <>
                <TextField
                  label="E-mail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  fullWidth
                  autoComplete="username"
                />
                <TextField
                  label="Senha"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  fullWidth
                  autoComplete="current-password"
                />
              </>
            ) : (
              <TextField
                label="Código OTP"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                fullWidth
                slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 6 } }}
              />
            )}

            {error ? <Alert severity="error">{error}</Alert> : null}

            <Button type="submit" variant="contained" size="large" disabled={loading}>
              {loading ? 'Aguarde...' : tempToken ? 'Confirmar' : 'Entrar'}
            </Button>

            {!tempToken ? (
              <Link
                component={RouterLink}
                to="/set-password"
                underline="hover"
                sx={{ textAlign: 'center' }}
              >
                Recebi um convite — definir senha
              </Link>
            ) : null}

            {tempToken ? (
              <Button
                type="button"
                onClick={() => {
                  setTempToken(null)
                  setCode('')
                  setError('')
                }}
              >
                Voltar
              </Button>
            ) : null}
          </Stack>
        </Box>

        {!tempToken ? (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 3, display: 'block' }}>
            Demo: admin@demo.com / admin123 · func@demo.com / func123
          </Typography>
        ) : null}
      </Paper>
    </Box>
  )
}
