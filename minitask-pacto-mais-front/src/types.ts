export type Role = 'ADMIN' | 'FUNCIONARIO'

export type TaskStatus =
  | 'PLANNING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'AWAITING_REVIEW'
  | 'IN_REVIEW'
  | 'REJECTED'
  | 'COMPLETED'
  | 'CANCELLED'

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export type WhatsAppConnectionStatus =
  | 'PENDING'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'DISCONNECTED'

export interface AuthUser {
  token: string
  userId: string
  name: string
  email: string
  phone: string | null
  phoneVerified: boolean
  role: Role
  twoFactorEnabled: boolean
  needsPhoneVerification: boolean
  mustChangePassword: boolean
}

export interface LoginChallenge {
  requires2fa: true
  tempToken: string
  deliveryChannel: string
}

export interface MeResponse {
  id: string
  name: string
  email: string
  phone: string | null
  phoneVerified: boolean
  role: Role
  twoFactorEnabled: boolean
  twoFactorPending: boolean
}

export interface UserResponse {
  id: string
  name: string
  email: string
  phone: string | null
  role: Role
  mustChangePassword: boolean
  phoneVerified: boolean
  twoFactorEnabled: boolean
  twoFactorPending: boolean
}

export interface MemberResponse {
  userId: string
  name: string
  email: string
  enabled: boolean
}

export interface TeamResponse {
  id: string
  name: string
  color: string
  members: MemberResponse[]
}

export interface BoardResponse {
  id: string
  name: string
  teamId: string
  teamName: string
  teamColor: string
}

export interface TaskResponse {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: Priority
  boardId: string
  boardName: string
  teamId: string
  teamName: string
  teamColor: string
  assigneeId: string | null
  assigneeName: string | null
  createdById: string | null
  createdByName: string | null
  createdAt: string
  dueDate: string | null
  updatedAt: string | null
  rating: number | null
  ratingDescription: string | null
}

export interface KanbanResponse {
  boardId: string
  boardName: string
  teamId: string
  teamName: string
  teamColor: string
  columns: Partial<Record<TaskStatus, TaskResponse[]>>
}

export interface CommentResponse {
  id: string
  taskId: string
  authorId: string
  authorName: string
  body: string
  createdAt: string
  updatedAt: string | null
}

export interface MessageResponse {
  message: string
  deliveryChannel: string | null
}

export interface WhatsAppInstanceResponse {
  id: string
  instanceName: string
  status: WhatsAppConnectionStatus
  ownerPhone: string | null
  active: boolean
  connectedAt: string | null
  createdAt: string
  updatedAt: string | null
}

export interface QrCodeResponse {
  id: string
  instanceName: string
  status: WhatsAppConnectionStatus
  pairingCode: string | null
  qrBase64: string | null
  code: string | null
}

export interface TaskRequest {
  title: string
  description?: string | null
  priority: Priority
  boardId: string
  assigneeId?: string | null
  dueDate?: string | null
}

export const KANBAN_COLUMNS: TaskStatus[] = [
  'PLANNING',
  'ASSIGNED',
  'IN_PROGRESS',
  'AWAITING_REVIEW',
  'IN_REVIEW',
  'REJECTED',
  'COMPLETED',
]

export const STATUS_LABELS: Record<TaskStatus, string> = {
  PLANNING: 'Planejamento',
  ASSIGNED: 'Atribuída',
  IN_PROGRESS: 'Em progresso',
  AWAITING_REVIEW: 'Aguardando review',
  IN_REVIEW: 'Em review',
  REJECTED: 'Rejeitada',
  COMPLETED: 'Concluída',
  CANCELLED: 'Cancelada',
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: 'Baixa',
  MEDIUM: 'Média',
  HIGH: 'Alta',
  CRITICAL: 'Crítica',
}
