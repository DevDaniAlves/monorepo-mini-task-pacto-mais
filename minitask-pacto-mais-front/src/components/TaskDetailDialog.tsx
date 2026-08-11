import { useEffect, useMemo, useState, type FormEvent } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { ApiError } from '@/api/client'
import * as api from '@/api/endpoints'
import { useAuth } from '@/auth/AuthContext'
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type CommentResponse,
  type Priority,
  type TaskResponse,
  type TeamResponse,
} from '@/types'

type Props = {
  taskId: string
  teams: TeamResponse[]
  onClose: () => void
  onChanged: () => void
}

export function TaskDetailDialog({ taskId, teams, onClose, onChanged }: Props) {
  const { isAdmin } = useAuth()
  const [task, setTask] = useState<TaskResponse | null>(null)
  const [comments, setComments] = useState<CommentResponse[]>([])
  const [error, setError] = useState('')
  const [comment, setComment] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('MEDIUM')
  const [assigneeId, setAssigneeId] = useState('')
  const [rating, setRating] = useState(5)
  const [evalComment, setEvalComment] = useState('')

  async function load() {
    try {
      const [t, c] = await Promise.all([api.getTask(taskId), api.listComments(taskId)])
      setTask(t)
      setComments(c)
      setTitle(t.title)
      setDescription(t.description ?? '')
      setPriority(t.priority)
      setAssigneeId(t.assigneeId ?? '')
      setRating(t.rating ?? 5)
      setError('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar tarefa')
    }
  }

  useEffect(() => {
    void load()
  }, [taskId])

  const teamMembers = useMemo(() => {
    if (!task) return []
    const team = teams.find((t) => t.id === task.teamId)
    return (team?.members ?? []).filter((m) => m.enabled)
  }, [task, teams])

  async function onSave(e: FormEvent) {
    e.preventDefault()
    if (!task || !isAdmin) return
    try {
      await api.updateTask(task.id, {
        title,
        description,
        priority,
        boardId: task.boardId,
        assigneeId: assigneeId || null,
        dueDate: task.dueDate,
      })
      await load()
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao salvar')
    }
  }

  async function onComment(e: FormEvent) {
    e.preventDefault()
    if (!comment.trim()) return
    try {
      await api.addComment(taskId, comment.trim())
      setComment('')
      await load()
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao comentar')
    }
  }

  async function onEvaluate(outcome: 'APPROVED' | 'REJECTED') {
    try {
      await api.evaluateTask(taskId, rating, outcome, evalComment)
      await load()
      onChanged()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao avaliar')
    }
  }

  async function onDelete() {
    if (!task || !confirm('Excluir esta tarefa?')) return
    try {
      await api.deleteTask(task.id)
      onChanged()
      onClose()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao excluir')
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{task?.title ?? 'Tarefa'}</DialogTitle>
      <DialogContent dividers>
        {error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : null}
        {!task ? (
          <Typography color="text.secondary">Carregando...</Typography>
        ) : (
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              {STATUS_LABELS[task.status]} · {task.boardName} · {task.teamName}
            </Typography>

            {isAdmin ? (
              <Box component="form" onSubmit={onSave}>
                <Stack spacing={2}>
                  <TextField
                    label="Título"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    fullWidth
                    required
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
                  >
                    <MenuItem value="">Sem responsável</MenuItem>
                    {teamMembers.map((m) => (
                      <MenuItem key={m.userId} value={m.userId}>
                        {m.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button type="submit" variant="contained">
                    Salvar
                  </Button>
                </Stack>
              </Box>
            ) : (
              <>
                <Typography>{task.description || 'Sem descrição'}</Typography>
                <Typography variant="body2">
                  Responsável: {task.assigneeName ?? '—'} · Prioridade:{' '}
                  {PRIORITY_LABELS[task.priority]}
                </Typography>
              </>
            )}

            {isAdmin && task.status === 'IN_REVIEW' ? (
              <Box>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2" gutterBottom>
                  Avaliar
                </Typography>
                <Stack spacing={1.5}>
                  <TextField
                    type="number"
                    label="Nota (1-5)"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    slotProps={{ htmlInput: { min: 1, max: 5 } }}
                  />
                  <TextField
                    label="Comentário da avaliação"
                    value={evalComment}
                    onChange={(e) => setEvalComment(e.target.value)}
                    fullWidth
                  />
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" color="success" onClick={() => void onEvaluate('APPROVED')}>
                      Aprovar
                    </Button>
                    <Button variant="outlined" color="error" onClick={() => void onEvaluate('REJECTED')}>
                      Rejeitar
                    </Button>
                  </Stack>
                </Stack>
              </Box>
            ) : null}

            <Divider />
            <Typography variant="subtitle2">Comentários</Typography>
            <Stack spacing={1}>
              {comments.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Nenhum comentário
                </Typography>
              ) : (
                comments.map((c) => (
                  <Box key={c.id} sx={{ p: 1.5, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      {c.authorName} · {new Date(c.createdAt).toLocaleString()}
                    </Typography>
                    <Typography variant="body2">{c.body}</Typography>
                  </Box>
                ))
              )}
            </Stack>
            <Box component="form" onSubmit={onComment}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <TextField
                  label="Novo comentário"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  fullWidth
                  size="small"
                />
                <Button type="submit" variant="outlined">
                  Enviar
                </Button>
              </Stack>
            </Box>
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        {isAdmin && task ? (
          <Button color="error" onClick={() => void onDelete()}>
            Excluir
          </Button>
        ) : null}
        <Button onClick={onClose}>Fechar</Button>
      </DialogActions>
    </Dialog>
  )
}
