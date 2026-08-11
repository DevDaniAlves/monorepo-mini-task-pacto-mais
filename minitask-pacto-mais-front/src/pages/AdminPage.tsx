import { useCallback, useEffect, useState, type FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { ApiError } from '@/api/client'
import * as api from '@/api/endpoints'
import { useAuth } from '@/auth/AuthContext'
import type {
  QrCodeResponse,
  Role,
  TeamResponse,
  UserResponse,
  WhatsAppInstanceResponse,
} from '@/types'

export function AdminPage() {
  const { isAdmin } = useAuth()
  const [tab, setTab] = useState(0)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [teams, setTeams] = useState<TeamResponse[]>([])
  const [users, setUsers] = useState<UserResponse[]>([])
  const [instances, setInstances] = useState<WhatsAppInstanceResponse[]>([])
  const [qr, setQr] = useState<QrCodeResponse | null>(null)
  const [waConfigured, setWaConfigured] = useState<boolean | null>(null)
  const [waStatusMsg, setWaStatusMsg] = useState('')

  const [teamName, setTeamName] = useState('')
  const [teamColor, setTeamColor] = useState('#2563EB')
  const [boardName, setBoardName] = useState('')
  const [boardTeamId, setBoardTeamId] = useState('')
  const [memberTeamId, setMemberTeamId] = useState('')
  const [memberUserId, setMemberUserId] = useState('')

  const [empName, setEmpName] = useState('')
  const [empEmail, setEmpEmail] = useState('')
  const [empPhone, setEmpPhone] = useState('')
  const [empRole, setEmpRole] = useState<Role>('FUNCIONARIO')
  const [empTeamId, setEmpTeamId] = useState('')

  const [phoneDialogUser, setPhoneDialogUser] = useState<UserResponse | null>(null)
  const [phoneDraft, setPhoneDraft] = useState('')
  const [phoneSaving, setPhoneSaving] = useState(false)

  const [waName, setWaName] = useState('minitask')

  const load = useCallback(async () => {
    try {
      const [t, u] = await Promise.all([api.listTeams(), api.listUsers()])
      setTeams(t)
      setUsers(u)
      if (!boardTeamId && t[0]) setBoardTeamId(t[0].id)
      if (!memberTeamId && t[0]) setMemberTeamId(t[0].id)
      if (!empTeamId && t[0]) setEmpTeamId(t[0].id)
      if (!memberUserId && u[0]) setMemberUserId(u[0].id)
      try {
        const status = await api.getWhatsAppServerStatus()
        setWaConfigured(status.configured)
        setWaStatusMsg(status.message)
        setInstances(await api.listWhatsAppInstances())
      } catch {
        setWaConfigured(null)
        setWaStatusMsg('')
        setInstances([])
      }
      setError('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar admin')
    }
  }, [boardTeamId, memberTeamId, memberUserId, empTeamId])

  useEffect(() => {
    if (isAdmin) void load()
  }, [isAdmin, load])

  if (!isAdmin) {
    return <Alert severity="warning">Apenas ADMIN acessa esta área.</Alert>
  }

  async function createTeam(e: FormEvent) {
    e.preventDefault()
    try {
      await api.createTeam(teamName.trim(), teamColor)
      setTeamName('')
      setMessage('Time criado')
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao criar time')
    }
  }

  async function createBoard(e: FormEvent) {
    e.preventDefault()
    try {
      await api.createBoard(boardName.trim(), boardTeamId)
      setBoardName('')
      setMessage('Board criado')
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao criar board')
    }
  }

  async function addMember(e: FormEvent) {
    e.preventDefault()
    try {
      await api.addTeamMember(memberTeamId, memberUserId)
      setMessage('Membro adicionado')
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao adicionar membro')
    }
  }

  async function createEmployee(e: FormEvent) {
    e.preventDefault()
    try {
      const res = await api.createEmployee({
        name: empName.trim(),
        email: empEmail.trim(),
        phone: empPhone.trim(),
        role: empRole,
        teamId: empTeamId || null,
      })
      setEmpName('')
      setEmpEmail('')
      setEmpPhone('')
      setMessage(
        `${res.message} Canal: ${res.deliveryChannel}. Peça para abrir /set-password.`,
      )
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao cadastrar')
    }
  }

  function openPhoneDialog(user: UserResponse) {
    setPhoneDialogUser(user)
    setPhoneDraft(user.phone ?? '')
    setError('')
  }

  function closePhoneDialog() {
    setPhoneDialogUser(null)
    setPhoneDraft('')
    setPhoneSaving(false)
  }

  async function saveUserPhone() {
    if (!phoneDialogUser) return
    setPhoneSaving(true)
    setError('')
    try {
      const updated = await api.updateUserPhone(phoneDialogUser.id, phoneDraft.trim() || null)
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
      setMessage(
        updated.phone
          ? `Telefone atualizado para ${updated.name}`
          : `Telefone removido de ${updated.name}. 2FA desativado.`,
      )
      closePhoneDialog()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao atualizar telefone')
      setPhoneSaving(false)
    }
  }

  async function removeUserPhone() {
    if (!phoneDialogUser) return
    setPhoneSaving(true)
    setError('')
    try {
      const updated = await api.updateUserPhone(phoneDialogUser.id, null)
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
      setMessage(`Telefone removido de ${updated.name}. 2FA desativado.`)
      closePhoneDialog()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao remover telefone')
      setPhoneSaving(false)
    }
  }

  async function createWa(e: FormEvent) {
    e.preventDefault()
    try {
      const res = await api.createWhatsAppInstance(waName.trim())
      setQr(res)
      setMessage('Instância criada — escaneie o QR')
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro Evolution')
    }
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h4">Admin</Typography>
      <Typography color="text.secondary">
        Times, funcionários, boards e conexão WhatsApp. Tarefas são criadas no Kanban.
      </Typography>

      {error ? <Alert severity="error">{error}</Alert> : null}
      {message ? <Alert severity="success" onClose={() => setMessage('')}>{message}</Alert> : null}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tab label="Times / Boards" />
        <Tab label="Funcionários" />
        <Tab label="WhatsApp" />
      </Tabs>

      {tab === 0 ? (
        <Stack spacing={2}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Novo time
              </Typography>
              <Box component="form" onSubmit={createTeam}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                  <TextField
                    label="Nome"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    required
                    fullWidth
                  />
                  <TextField
                    label="Cor"
                    type="color"
                    value={teamColor}
                    onChange={(e) => setTeamColor(e.target.value)}
                    sx={{ width: 100 }}
                  />
                  <Button type="submit" variant="contained">
                    Criar
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Novo board
              </Typography>
              <Box component="form" onSubmit={createBoard}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                  <TextField
                    label="Nome do board"
                    value={boardName}
                    onChange={(e) => setBoardName(e.target.value)}
                    required
                    fullWidth
                  />
                  <TextField
                    select
                    label="Time"
                    value={boardTeamId}
                    onChange={(e) => setBoardTeamId(e.target.value)}
                    sx={{ minWidth: 180 }}
                  >
                    {teams.map((t) => (
                      <MenuItem key={t.id} value={t.id}>
                        {t.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button type="submit" variant="contained" disabled={!boardTeamId}>
                    Criar
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Adicionar membro ao time
              </Typography>
              <Box component="form" onSubmit={addMember}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                  <TextField
                    select
                    label="Time"
                    value={memberTeamId}
                    onChange={(e) => setMemberTeamId(e.target.value)}
                    fullWidth
                  >
                    {teams.map((t) => (
                      <MenuItem key={t.id} value={t.id}>
                        {t.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    select
                    label="Usuário"
                    value={memberUserId}
                    onChange={(e) => setMemberUserId(e.target.value)}
                    fullWidth
                  >
                    {users.map((u) => (
                      <MenuItem key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button type="submit" variant="contained">
                    Adicionar
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          {teams.map((t) => (
            <Card key={t.id} variant="outlined">
              <CardContent>
                <Stack direction="row" spacing={1} sx={{ mb: 1, alignItems: 'center' }}>
                  <Box sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: t.color }} />
                  <Typography variant="h6">{t.name}</Typography>
                </Stack>
                <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {(t.members ?? []).map((m) => (
                    <Chip
                      key={m.userId}
                      size="small"
                      label={`${m.name}${m.enabled ? '' : ' (off)'}`}
                      onDelete={
                        m.enabled
                          ? () => {
                              void api
                                .removeTeamMember(t.id, m.userId)
                                .then(load)
                                .catch((err) =>
                                  setError(err instanceof ApiError ? err.message : 'Erro'),
                                )
                            }
                          : undefined
                      }
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : null}

      {tab === 1 ? (
        <Stack spacing={2}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Convidar funcionário
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Informe o telefone. Enviamos um código por WhatsApp (ou e-mail) para definir a senha em
                /set-password — sem senha provisória digitada aqui.
              </Typography>
              <Box component="form" onSubmit={createEmployee}>
                <Stack spacing={2}>
                  <TextField
                    label="Nome"
                    value={empName}
                    onChange={(e) => setEmpName(e.target.value)}
                    required
                    fullWidth
                  />
                  <TextField
                    label="E-mail"
                    type="email"
                    value={empEmail}
                    onChange={(e) => setEmpEmail(e.target.value)}
                    required
                    fullWidth
                  />
                  <TextField
                    label="Telefone (WhatsApp)"
                    value={empPhone}
                    onChange={(e) => setEmpPhone(e.target.value)}
                    required
                    fullWidth
                    placeholder="11999999999"
                    helperText="Obrigatório para o convite"
                  />
                  <TextField
                    select
                    label="Papel"
                    value={empRole}
                    onChange={(e) => setEmpRole(e.target.value as Role)}
                    fullWidth
                  >
                    <MenuItem value="FUNCIONARIO">FUNCIONARIO</MenuItem>
                    <MenuItem value="ADMIN">ADMIN</MenuItem>
                  </TextField>
                  <TextField
                    select
                    label="Time"
                    value={empTeamId}
                    onChange={(e) => setEmpTeamId(e.target.value)}
                    fullWidth
                    required
                    helperText="O funcionário entra direto neste time"
                  >
                    {teams.map((t) => (
                      <MenuItem key={t.id} value={t.id}>
                        {t.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button type="submit" variant="contained" disabled={!empTeamId}>
                    Enviar convite
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Usuários
              </Typography>
              <Stack spacing={1}>
                {users.map((u) => (
                  <Stack
                    key={u.id}
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{ alignItems: { sm: 'center' }, py: 0.5 }}
                  >
                    <Typography sx={{ flex: 1 }}>
                      {u.name} — {u.email}
                      {u.phone ? ` · ${u.phone}` : ' · sem telefone'}
                    </Typography>
                    <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                      <Chip size="small" label={u.role} />
                      {u.phoneVerified ? (
                        <Chip size="small" color="success" label="tel. verificado" />
                      ) : null}
                      {u.twoFactorEnabled ? (
                        <Chip size="small" color="info" label="2FA" />
                      ) : null}
                      {u.mustChangePassword ? (
                        <Chip size="small" color="warning" label="senha pendente" />
                      ) : null}
                      <Button size="small" onClick={() => openPhoneDialog(u)}>
                        Telefone
                      </Button>
                      {u.mustChangePassword ? (
                        <Button
                          size="small"
                          onClick={() =>
                            void api
                              .resendEmployeeInvite(u.id)
                              .then((r) => setMessage(`Reenviado via ${r.deliveryChannel}`))
                              .catch((err) =>
                                setError(
                                  err instanceof ApiError ? err.message : 'Erro ao reenviar',
                                ),
                              )
                          }
                        >
                          Reenviar convite
                        </Button>
                      ) : null}
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>

          <Dialog open={phoneDialogUser != null} onClose={closePhoneDialog} fullWidth maxWidth="xs">
            <DialogTitle>
              Telefone — {phoneDialogUser?.name}
            </DialogTitle>
            <DialogContent>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Remover o telefone desativa o 2FA automaticamente.
              </Typography>
              <TextField
                label="Telefone (WhatsApp)"
                value={phoneDraft}
                onChange={(e) => setPhoneDraft(e.target.value)}
                fullWidth
                autoFocus
                placeholder="11999999999"
                helperText="Deixe vazio e salve, ou use Remover, para limpar"
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={closePhoneDialog} disabled={phoneSaving}>
                Cancelar
              </Button>
              <Button
                color="warning"
                onClick={() => void removeUserPhone()}
                disabled={phoneSaving || !phoneDialogUser?.phone}
              >
                Remover
              </Button>
              <Button variant="contained" onClick={() => void saveUserPhone()} disabled={phoneSaving}>
                Salvar
              </Button>
            </DialogActions>
          </Dialog>
        </Stack>
      ) : null}

      {tab === 2 ? (
        <Stack spacing={2}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Conectar WhatsApp
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                O front só chama a API. URL/API key da Evolution e webhook do n8n vêm do .env do
                backend (MESSAGES_UPSERT).
              </Typography>
              {waConfigured === false ? (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  {waStatusMsg || 'Servidor WhatsApp não configurado no backend.'}
                </Alert>
              ) : null}
              {waConfigured === true ? (
                <Alert severity="success" sx={{ mb: 2 }}>
                  {waStatusMsg}
                </Alert>
              ) : null}
              <Box component="form" onSubmit={createWa}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                  <TextField
                    label="Nome da instância"
                    value={waName}
                    onChange={(e) => setWaName(e.target.value)}
                    required
                    fullWidth
                    disabled={waConfigured === false}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    color="secondary"
                    disabled={waConfigured === false}
                  >
                    Criar + QR
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          {qr?.qrBase64 ? (
            <Card variant="outlined">
              <CardContent>
                <Typography gutterBottom>Escaneie no WhatsApp</Typography>
                <Box
                  component="img"
                  src={qr.qrBase64.startsWith('data:') ? qr.qrBase64 : `data:image/png;base64,${qr.qrBase64}`}
                  alt="QR WhatsApp"
                  sx={{ maxWidth: 280, display: 'block' }}
                />
                {qr.pairingCode ? (
                  <Typography variant="body2">Pairing: {qr.pairingCode}</Typography>
                ) : null}
                <Button
                  sx={{ mt: 1 }}
                  onClick={() =>
                    void api.refreshWhatsAppStatus(qr.id).then((i) => {
                      setMessage(`Status: ${i.status}${i.active ? ' (ativa)' : ''}`)
                      return load()
                    })
                  }
                >
                  Atualizar status
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {instances.map((i) => (
            <Card key={i.id} variant="outlined">
              <CardContent>
                <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                  <Typography variant="subtitle1" sx={{ flex: 1 }}>
                    {i.instanceName}
                  </Typography>
                  <Chip size="small" label={i.status} color={i.status === 'CONNECTED' ? 'success' : 'default'} />
                  {i.active ? <Chip size="small" color="primary" label="ativa" /> : null}
                </Stack>
                <Stack direction="row" spacing={1} useFlexGap sx={{ mt: 1.5, flexWrap: 'wrap' }}>
                  <Button size="small" onClick={() => void api.getWhatsAppQr(i.id).then(setQr)}>
                    QR
                  </Button>
                  <Button
                    size="small"
                    onClick={() =>
                      void api.refreshWhatsAppStatus(i.id).then(() => {
                        setMessage('Status atualizado')
                        return load()
                      })
                    }
                  >
                    Refresh
                  </Button>
                  <Button
                    size="small"
                    disabled={i.status !== 'CONNECTED'}
                    onClick={() =>
                      void api.activateWhatsApp(i.id).then(() => {
                        setMessage('Instância ativada')
                        return load()
                      })
                    }
                  >
                    Ativar
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() =>
                      void api.disconnectWhatsApp(i.id).then(() => {
                        setMessage('Desconectada')
                        return load()
                      })
                    }
                  >
                    Desconectar
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : null}
    </Stack>
  )
}
