import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { ApiError } from '@/api/client'
import * as api from '@/api/endpoints'

export function SetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [email, setEmail] = useState(params.get('email') ?? '')
  const [code, setCode] = useState(params.get('code') ?? '')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setOk('')
    if (password !== confirm) {
      setError('As senhas não coincidem')
      return
    }
    if (password.length < 6) {
      setError('Senha mínima de 6 caracteres')
      return
    }
    setLoading(true)
    try {
      const res = await api.resetPassword(email.trim().toLowerCase(), code.trim(), password)
      setOk(res.message || 'Senha definida! Faça login.')
      setTimeout(() => navigate('/login', { replace: true }), 1200)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível definir a senha')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2, bgcolor: 'background.default' }}>
      <Paper sx={{ width: '100%', maxWidth: 440, p: 4 }}>
        <Typography variant="overline" color="primary">
          Mini Task
        </Typography>
        <Typography variant="h4" gutterBottom>
          Definir senha
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Use o código enviado por WhatsApp ou e-mail no convite.
        </Typography>
        <Box component="form" onSubmit={onSubmit}>
          <Stack spacing={2}>
            <TextField
              label="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Código"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Nova senha"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Confirmar senha"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              fullWidth
            />
            {error ? <Alert severity="error">{error}</Alert> : null}
            {ok ? <Alert severity="success">{ok}</Alert> : null}
            <Button type="submit" variant="contained" size="large" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar senha'}
            </Button>
            <Link component={RouterLink} to="/login" underline="hover">
              Voltar ao login
            </Link>
          </Stack>
        </Box>
      </Paper>
    </Box>
  )
}
