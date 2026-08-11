import {
  type Dispatch,
  type DragEvent,
  type SetStateAction,
  useState,
} from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment'
import { motion } from 'framer-motion'
import {
  KANBAN_COLUMNS,
  STATUS_LABELS,
  type TaskResponse,
  type TaskStatus,
} from '@/types'

export type KanbanCard = {
  id: string
  title: string
  status: TaskStatus
  task?: TaskResponse
}

type KanbanBoardProps = {
  cards: KanbanCard[]
  setCards?: Dispatch<SetStateAction<KanbanCard[]>>
  onStatusChange?: (cardId: string, next: TaskStatus) => void | Promise<void>
  onCardClick?: (card: KanbanCard) => void
  allowCancel?: boolean
  readOnly?: boolean
}

const COLUMN_COLORS: Partial<Record<TaskStatus, string>> = {
  PLANNING: '#6B7280',
  ASSIGNED: '#CA8A04',
  IN_PROGRESS: '#2563EB',
  AWAITING_REVIEW: '#7C3AED',
  IN_REVIEW: '#DB2777',
  REJECTED: '#DC2626',
  COMPLETED: '#059669',
  CANCELLED: '#9CA3AF',
}

export function KanbanBoard({
  cards,
  setCards,
  onStatusChange,
  onCardClick,
  allowCancel = false,
  readOnly = false,
}: KanbanBoardProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        overflowX: 'auto',
        pb: 2,
        minHeight: 480,
        alignItems: 'stretch',
      }}
    >
      {KANBAN_COLUMNS.map((status) => (
        <Column
          key={status}
          status={status}
          cards={cards}
          setCards={setCards}
          onStatusChange={onStatusChange}
          onCardClick={onCardClick}
          readOnly={readOnly}
        />
      ))}
      {allowCancel && !readOnly && (
        <BurnBarrel setCards={setCards} onStatusChange={onStatusChange} />
      )}
    </Box>
  )
}

type ColumnProps = {
  status: TaskStatus
  cards: KanbanCard[]
  setCards?: Dispatch<SetStateAction<KanbanCard[]>>
  onStatusChange?: (cardId: string, next: TaskStatus) => void | Promise<void>
  onCardClick?: (card: KanbanCard) => void
  readOnly: boolean
}

function Column({
  status,
  cards,
  setCards,
  onStatusChange,
  onCardClick,
  readOnly,
}: ColumnProps) {
  const [active, setActive] = useState(false)
  const filtered = cards.filter((c) => c.status === status)

  const handleDragStart = (e: DragEvent, card: KanbanCard) => {
    e.dataTransfer.setData('cardId', card.id)
  }

  const handleDragEnd = async (e: DragEvent) => {
    const cardId = e.dataTransfer.getData('cardId')
    setActive(false)
    clearHighlights()
    if (!cardId || readOnly) return

    const indicators = getIndicators()
    const { element } = getNearestIndicator(e, indicators)
    const before = element.dataset.before || '-1'
    if (before === cardId) return

    const current = cards.find((c) => c.id === cardId)
    if (!current || current.status === status) {
    }

    if (setCards) {
      setCards((prev) => {
        let copy = [...prev]
        const card = copy.find((c) => c.id === cardId)
        if (!card) return prev
        const updated = { ...card, status }
        copy = copy.filter((c) => c.id !== cardId)
        if (before === '-1') {
          copy.push(updated)
        } else {
          const idx = copy.findIndex((c) => c.id === before)
          if (idx >= 0) copy.splice(idx, 0, updated)
          else copy.push(updated)
        }
        return copy
      })
    }

    if (current && current.status !== status && onStatusChange) {
      await onStatusChange(cardId, status)
    }
  }

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    if (readOnly) return
    highlightIndicator(e)
    setActive(true)
  }

  const clearHighlights = (els?: HTMLElement[]) => {
    ;(els || getIndicators()).forEach((i) => {
      i.style.opacity = '0'
    })
  }

  const highlightIndicator = (e: DragEvent) => {
    const indicators = getIndicators()
    clearHighlights(indicators)
    getNearestIndicator(e, indicators).element.style.opacity = '1'
  }

  const getNearestIndicator = (e: DragEvent, indicators: HTMLElement[]) => {
    const DISTANCE_OFFSET = 50
    return indicators.reduce(
      (closest, child) => {
        const box = child.getBoundingClientRect()
        const offset = e.clientY - (box.top + DISTANCE_OFFSET)
        if (offset < 0 && offset > closest.offset) {
          return { offset, element: child }
        }
        return closest
      },
      {
        offset: Number.NEGATIVE_INFINITY,
        element: indicators[indicators.length - 1],
      },
    )
  }

  const getIndicators = () =>
    Array.from(
      document.querySelectorAll(`[data-column="${status}"]`),
    ) as HTMLElement[]

  return (
    <Paper
      elevation={0}
      sx={{
        width: 260,
        flexShrink: 0,
        p: 1.5,
        bgcolor: active ? 'action.hover' : 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
      }}
      onDrop={handleDragEnd}
      onDragOver={handleDragOver}
      onDragLeave={() => {
        clearHighlights()
        setActive(false)
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5, px: 0.5 }}>
        <Typography variant="subtitle2" sx={{ color: COLUMN_COLORS[status] }}>
          {STATUS_LABELS[status]}
        </Typography>
        <Chip size="small" label={filtered.length} />
      </Box>

      <Box sx={{ flex: 1, minHeight: 120 }}>
        {filtered.map((card) => (
          <CardItem
            key={card.id}
            card={card}
            handleDragStart={handleDragStart}
            onClick={onCardClick}
            readOnly={readOnly}
          />
        ))}
        <DropIndicator beforeId={null} column={status} />
      </Box>
    </Paper>
  )
}

function CardItem({
  card,
  handleDragStart,
  onClick,
  readOnly,
}: {
  card: KanbanCard
  handleDragStart: (e: DragEvent, card: KanbanCard) => void
  onClick?: (card: KanbanCard) => void
  readOnly: boolean
}) {
  return (
    <>
      <DropIndicator beforeId={card.id} column={card.status} />
      <motion.div layout layoutId={card.id}>
        <Paper
          draggable={!readOnly}
          onDragStart={(e) => handleDragStart(e as unknown as DragEvent, card)}
          onClick={() => onClick?.(card)}
          sx={{
            p: 1.5,
            mb: 0.5,
            cursor: readOnly ? 'pointer' : 'grab',
            bgcolor: 'grey.50',
            border: '1px solid',
            borderColor: 'divider',
            '&:active': { cursor: readOnly ? 'pointer' : 'grabbing' },
          }}
        >
          <Typography variant="body2">{card.title}</Typography>
          {card.task?.assigneeName && (
            <Typography variant="caption" color="text.secondary">
              {card.task.assigneeName}
            </Typography>
          )}
        </Paper>
      </motion.div>
    </>
  )
}

function DropIndicator({
  beforeId,
  column,
}: {
  beforeId: string | null
  column: TaskStatus
}) {
  return (
    <Box
      data-before={beforeId || '-1'}
      data-column={column}
      sx={{
        my: 0.5,
        height: 3,
        width: '100%',
        bgcolor: 'secondary.main',
        opacity: 0,
        borderRadius: 1,
      }}
    />
  )
}

function BurnBarrel({
  setCards,
  onStatusChange,
}: {
  setCards?: Dispatch<SetStateAction<KanbanCard[]>>
  onStatusChange?: (cardId: string, next: TaskStatus) => void | Promise<void>
}) {
  const [active, setActive] = useState(false)

  return (
    <Paper
      onDrop={async (e) => {
        const cardId = e.dataTransfer.getData('cardId')
        setActive(false)
        if (!cardId) return
        setCards?.((prev) =>
          prev.map((c) => (c.id === cardId ? { ...c, status: 'CANCELLED' } : c)),
        )
        await onStatusChange?.(cardId, 'CANCELLED')
      }}
      onDragOver={(e) => {
        e.preventDefault()
        setActive(true)
      }}
      onDragLeave={() => setActive(false)}
      sx={{
        width: 200,
        flexShrink: 0,
        minHeight: 200,
        mt: 4,
        display: 'grid',
        placeContent: 'center',
        border: '2px dashed',
        borderColor: active ? 'error.main' : 'divider',
        bgcolor: active ? 'error.light' : 'transparent',
        color: active ? 'error.dark' : 'text.secondary',
      }}
    >
      {active ? <LocalFireDepartmentIcon fontSize="large" /> : <DeleteOutlinedIcon fontSize="large" />}
      <Typography variant="caption" sx={{ mt: 1 }}>
        Cancelar
      </Typography>
    </Paper>
  )
}

export const DEMO_CARDS: KanbanCard[] = [
  { id: '1', title: 'Configurar ambiente', status: 'IN_PROGRESS' },
  { id: '2', title: 'Revisar layout do Kanban', status: 'ASSIGNED' },
  { id: '3', title: 'Planejar integração n8n', status: 'PLANNING' },
]
