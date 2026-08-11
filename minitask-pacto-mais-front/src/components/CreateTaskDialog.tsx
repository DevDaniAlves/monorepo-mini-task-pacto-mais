import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { ApiError } from '@/api/client'
import * as api from '@/api/endpoints'
import {
  PRIORITY_LABELS,
  type BoardResponse,
  type Priority,
  type TeamResponse,
} from '@/types'

type Props = {
  teams: TeamResponse[]
  boards: BoardResponse[]
  initialTeamId?: string
  onClose: () => void
  onCreated: () => void
}

export function CreateTaskDialog({ teams, boards, initialTeamId, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('MEDIUM')
  const [teamId, setTeamId] = useState(
    initialTeamId && teams.some((t) => t.id === initialTeamId)
      ? initialTeamId
      : (teams[0]?.id ?? ''),
  )
  const teamBoards = useMemo(
    () => boards.filter((b) => b.teamId === teamId),
    [boards, teamId],
  )
  const [boardId, setBoardId] = useState(teamBoards[0]?.id ?? '')
  const [assigneeId, setAssigneeId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const members = useMemo(() => {
    const team = teams.find((t) => t.id === teamId)
    return (team?.members ?? []).filter((m) => m.enabled)
  }, [teams, teamId])

  function onTeamChange(nextTeamId: string) {
    setTeamId(nextTeamId)
    setAssigneeId('')
    const nextBoards = boards.filter((b) => b.teamId === nextTeamId)
    setBoardId(nextBoards[0]?.id ?? '')
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.createTask({
        title: title.trim(),
        description: description.trim() || null,
        priority,
        boardId,
        assigneeId: assigneeId || null,
      })
      onCreated()
      onClose()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao criar tarefa')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Nova tarefa</DialogTitle>
      <BoxForm onSubmit={onSubmit}>
        <DialogContent dividers>
          <Stack spacing={2}>
            {error ? <Alert severity="error">{error}</Alert> : null}
            <TextField
              label="Título"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Descrição"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
            <TextField
              select
              label="Time"
              value={teamId}
              onChange={(e) => onTeamChange(e.target.value)}
              required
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
              label="Board"
              value={boardId}
              onChange={(e) => setBoardId(e.target.value)}
              required
              fullWidth
              disabled={!teamId || teamBoards.length === 0}
              helperText={!teamId ? 'Selecione o time' : teamBoards.length === 0 ? 'Este time não tem board' : undefined}
            >
              {teamBoards.map((b) => (
                <MenuItem key={b.id} value={b.id}>
                  {b.name}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Prioridade"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              fullWidth
            >
              {(Object.keys(PRIORITY_LABELS) as Priority[]).map((p) => (
                <MenuItem key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Responsável"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              fullWidth
              disabled={!teamId}
              helperText={
                teamId && members.length === 0
                  ? 'Nenhum integrante neste time'
                  : 'Somente integrantes do time selecionado'
              }
            >
              <MenuItem value="">Sem responsável</MenuItem>
              {members.map((m) => (
                <MenuItem key={m.userId} value={m.userId}>
                  {m.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={loading || !boardId}>
            {loading ? 'Criando...' : 'Criar'}
          </Button>
        </DialogActions>
      </BoxForm>
    </Dialog>
  )
}

function BoxForm({
  children,
  onSubmit,
}: {
  children: ReactNode
  onSubmit: (e: FormEvent) => void
}) {
  return (
    <form onSubmit={onSubmit} style={{ display: 'contents' }}>
      {children}
    </form>
  )
}
