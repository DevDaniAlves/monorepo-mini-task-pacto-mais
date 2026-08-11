import { useEffect, useState, type FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { ApiError } from '@/api/client'
import * as api from '@/api/endpoints'
import { useAuth } from '@/auth/AuthContext'
import type { MeResponse } from '@/types'

export function ProfilePage() {
  const { setUser, user } = useAuth()
  const [me, setMe] = useState<MeResponse | null>(null)
  const [loadError, setLoadError] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const [phone, setPhone] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [awaitingOtp, setAwaitingOtp] = useState(false)
  const [disablePassword, setDisablePassword] = useState('')

  useEffect(() => {
    api
      .getMe()
      .then((data) => {
        setMe(data)
        setPhone(data.phone ?? '')
      })
      .catch((err) => {
        setLoadError(err instanceof ApiError ? err.message : 'Falha ao carregar perfil')
      })
  }, [])

  async function onChangePassword(e: FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      const res = await api.changePassword(currentPassword, newPassword)
      setMessage(res.message)
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Falha ao alterar senha')
    }
  }

  async function onEnable2fa(e: FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      const res = await api.enable2fa(phone || undefined)
      setMessage(res.message + (res.deliveryChannel ? ` (${res.deliveryChannel})` : ''))
      setAwaitingOtp(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Falha ao iniciar 2FA')
    }
  }

  async function onConfirmPhone(e: FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      const auth = await api.verifyPhone(otpCode.trim())
      setUser(auth)
      const fresh = await api.getMe()
      setMe(fresh)
      setAwaitingOtp(false)
      setOtpCode('')
      setMessage('Telefone verificado / 2FA ativado')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Código inválido')
    }
  }

  async function onDisable2fa(e: FormEvent) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      const res = await api.disable2fa(disablePassword)
      setMessage(res.message)
      setDisablePassword('')
      const fresh = await api.getMe()
      setMe(fresh)
      if (user) {
        setUser({ ...user, twoFactorEnabled: fresh.twoFactorEnabled })
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Falha ao desativar 2FA')
    }
  }

  if (loadError) {
    return <Alert severity="error">{loadError}</Alert>
  }

  return (
    <Stack spacing={3} sx={{ maxWidth: 560 }}>
      <Box>
        <Typography variant="h4" gutterBottom>
          Perfil
        </Typography>
        <Typography color="text.secondary">Conta, senha e verificação em duas etapas.</Typography>
      </Box>

      {me ? (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6">{me.name}</Typography>
            <Typography color="text.secondary">{me.email}</Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap' }} useFlexGap>
              <Chip size="small" label={me.role} />
              <Chip
                size="small"
                color={me.twoFactorEnabled ? 'success' : 'default'}
                label={me.twoFactorEnabled ? '2FA ativo' : '2FA off'}
              />
              <Chip
                size="small"
                color={me.phoneVerified ? 'success' : 'warning'}
                label={me.phoneVerified ? 'Telefone ok' : 'Telefone pendente'}
              />
            </Stack>
            {me.phone ? (
              <Typography variant="body2" sx={{ mt: 1 }}>
                Telefone: {me.phone}
              </Typography>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <Typography color="text.secondary">Carregando...</Typography>
      )}

      {message ? <Alert severity="success">{message}</Alert> : null}
      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card variant="outlined">
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Alterar senha
          </Typography>
          <Box component="form" onSubmit={onChangePassword}>
            <Stack spacing={2}>
              <TextField
                label="Senha atual"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Nova senha"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                fullWidth
                helperText="Mínimo 6 caracteres"
              />
              <Button type="submit" variant="contained">
                Salvar senha
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Typography variant="h6" gutterBottom>
            2FA (WhatsApp / e-mail)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Requer Evolution/Brevo configurados no backend.
          </Typography>

          {!me?.twoFactorEnabled ? (
            <Box component="form" onSubmit={awaitingOtp ? onConfirmPhone : onEnable2fa}>
              <Stack spacing={2}>
                {!awaitingOtp ? (
                  <TextField
                    label="Telefone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    fullWidth
                    placeholder="11999999999"
                  />
                ) : (
                  <TextField
                    label="Código OTP"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    required
                    fullWidth
                  />
                )}
                <Button type="submit" variant="contained" color="secondary">
                  {awaitingOtp ? 'Confirmar código' : 'Ativar 2FA'}
                </Button>
              </Stack>
            </Box>
          ) : (
            <Box component="form" onSubmit={onDisable2fa}>
              <Stack spacing={2}>
                <Divider />
                <TextField
                  label="Senha para desativar 2FA"
                  type="password"
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  required
                  fullWidth
                />
                <Button type="submit" color="error" variant="outlined">
                  Desativar 2FA
                </Button>
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>
    </Stack>
  )
}
