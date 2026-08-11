import { useCallback, useEffect, useMemo, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { ApiError } from '@/api/client'
import * as api from '@/api/endpoints'
import { useAuth } from '@/auth/AuthContext'
import { CreateTaskDialog } from '@/components/CreateTaskDialog'
import { KanbanBoard, type KanbanCard } from '@/components/KanbanBoard'
import { TaskDetailDialog } from '@/components/TaskDetailDialog'
import {
  KANBAN_COLUMNS,
  type BoardResponse,
  type TaskResponse,
  type TaskStatus,
  type TeamResponse,
} from '@/types'

function flattenTasks(boards: Awaited<ReturnType<typeof api.kanbanOverview>>): TaskResponse[] {
  return boards.flatMap((board) =>
    KANBAN_COLUMNS.flatMap((status) => board.columns?.[status] ?? []),
  )
}

function toCards(tasks: TaskResponse[]): KanbanCard[] {
  return tasks.map((t) => ({
    id: t.id,
    title: t.title,
    status: t.status,
    task: t,
  }))
}

export function KanbanPage() {
  const { isAdmin } = useAuth()
  const [teams, setTeams] = useState<TeamResponse[]>([])
  const [allBoards, setAllBoards] = useState<BoardResponse[]>([])
  const [cards, setCards] = useState<KanbanCard[]>([])
  const [teamId, setTeamId] = useState<string>('ALL')
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const filter = teamId === 'ALL' ? undefined : teamId
      const [teamsData, allBoardsData, kanbanData] = await Promise.all([
        api.listTeams(),
        api.listBoards(),
        api.kanbanOverview(filter),
      ])
      setTeams(teamsData)
      setAllBoards(allBoardsData)
      setCards(toCards(flattenTasks(kanbanData)))
      setError('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar Kanban')
    } finally {
      setLoading(false)
    }
  }, [teamId])

  useEffect(() => {
    void load()
  }, [load])

  const boardLabel = useMemo(() => {
    if (!isAdmin) {
      if (teamId === 'ALL') return 'Minhas tarefas'
      const teamName = teams.find((t) => t.id === teamId)?.name ?? 'Time'
      return `Minhas tarefas · ${teamName}`
    }
    if (teamId === 'ALL') return 'Todos os times'
    return teams.find((t) => t.id === teamId)?.name ?? 'Time'
  }, [teamId, teams, isAdmin])

  async function onStatusChange(cardId: string, next: TaskStatus) {
    try {
      await api.changeTaskStatus(cardId, next)
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível mover a tarefa')
      await load()
    }
  }

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 3, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
      >
        <Box>
          <Typography variant="h4">Kanban</Typography>
          <Typography color="text.secondary">{boardLabel}</Typography>
        </Box>
        <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel id="team-filter">Equipe</InputLabel>
            <Select
              labelId="team-filter"
              label="Equipe"
              value={teamId}
              onChange={(e) => setTeamId(e.target.value)}
            >
              <MenuItem value="ALL">Todas</MenuItem>
              {teams.map((t) => (
                <MenuItem key={t.id} value={t.id}>
                  {t.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {isAdmin ? (
            <Button variant="contained" onClick={() => setCreateOpen(true)} disabled={allBoards.length === 0}>
              Nova tarefa
            </Button>
          ) : null}
          <Button variant="outlined" onClick={() => void load()}>
            Atualizar
          </Button>
        </Stack>
      </Stack>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      {loading ? <Typography color="text.secondary">Carregando...</Typography> : null}

      {!loading ? (
        <KanbanBoard
          cards={cards}
          setCards={setCards}
          onStatusChange={onStatusChange}
          onCardClick={(card) => setSelectedTaskId(card.id)}
          allowCancel={isAdmin}
        />
      ) : null}

      {selectedTaskId ? (
        <TaskDetailDialog
          taskId={selectedTaskId}
          teams={teams}
          onClose={() => setSelectedTaskId(null)}
          onChanged={() => void load()}
        />
      ) : null}

      {createOpen ? (
        <CreateTaskDialog
          teams={teams}
          boards={allBoards}
          initialTeamId={teamId !== 'ALL' ? teamId : undefined}
          onClose={() => setCreateOpen(false)}
          onCreated={() => void load()}
        />
      ) : null}
    </>
  )
}
