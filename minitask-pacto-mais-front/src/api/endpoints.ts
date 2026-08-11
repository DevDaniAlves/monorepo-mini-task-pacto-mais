import { apiFetch } from '@/api/client'
import type {
  AuthUser,
  BoardResponse,
  CommentResponse,
  KanbanResponse,
  LoginChallenge,
  MeResponse,
  MessageResponse,
  Priority,
  QrCodeResponse,
  Role,
  TaskRequest,
  TaskResponse,
  TaskStatus,
  TeamResponse,
  UserResponse,
  WhatsAppInstanceResponse,
} from '@/types'

export async function login(
  email: string,
  password: string,
): Promise<AuthUser | LoginChallenge> {
  return apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function verify2fa(tempToken: string, code: string): Promise<AuthUser> {
  return apiFetch('/api/auth/verify-2fa', {
    method: 'POST',
    body: JSON.stringify({ tempToken, code }),
  })
}

export async function verifyPhone(code: string): Promise<AuthUser> {
  return apiFetch('/api/auth/verify-phone', {
    method: 'POST',
    body: JSON.stringify({ code }),
  })
}

export async function registerUser(payload: {
  name: string
  email: string
  password: string
  role: Role
  phone?: string
  enableTwoFactor?: boolean
}): Promise<AuthUser> {
  return apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: payload.role,
      phone: payload.phone ?? null,
      enableTwoFactor: payload.enableTwoFactor ?? false,
    }),
  })
}

export async function createEmployee(payload: {
  name: string
  email: string
  phone: string
  role: Role
  teamId?: string | null
}): Promise<{
  userId: string
  email: string
  phone: string
  message: string
  deliveryChannel: string
}> {
  return apiFetch('/api/users', {
    method: 'POST',
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      role: payload.role,
      teamId: payload.teamId || null,
    }),
  })
}

export async function resendEmployeeInvite(userId: string): Promise<{
  userId: string
  email: string
  phone: string
  message: string
  deliveryChannel: string
}> {
  return apiFetch(`/api/users/${userId}/resend-invite`, { method: 'POST' })
}

export async function resetPassword(
  email: string,
  code: string,
  newPassword: string,
): Promise<MessageResponse> {
  return apiFetch('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email, code, newPassword }),
  })
}

export async function getMe(): Promise<MeResponse> {
  return apiFetch('/api/me')
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<MessageResponse> {
  return apiFetch('/api/me/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export async function enable2fa(phone?: string): Promise<MessageResponse> {
  return apiFetch('/api/me/2fa/enable', {
    method: 'POST',
    body: JSON.stringify({ phone: phone ?? null }),
  })
}

export async function disable2fa(password: string): Promise<MessageResponse> {
  return apiFetch('/api/me/2fa/disable', {
    method: 'POST',
    body: JSON.stringify({ password }),
  })
}

export async function listUsers(): Promise<UserResponse[]> {
  return apiFetch('/api/users')
}

export async function updateUserPhone(
  userId: string,
  phone: string | null,
): Promise<UserResponse> {
  return apiFetch(`/api/users/${userId}/phone`, {
    method: 'PATCH',
    body: JSON.stringify({ phone }),
  })
}

export async function listTeams(): Promise<TeamResponse[]> {
  return apiFetch('/api/teams')
}

export async function createTeam(name: string, color: string): Promise<TeamResponse> {
  return apiFetch('/api/teams', {
    method: 'POST',
    body: JSON.stringify({ name, color }),
  })
}

export async function addTeamMember(teamId: string, userId: string): Promise<TeamResponse> {
  return apiFetch(`/api/teams/${teamId}/members`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  })
}

export async function removeTeamMember(teamId: string, userId: string): Promise<void> {
  return apiFetch(`/api/teams/${teamId}/members/${userId}`, { method: 'DELETE' })
}

export async function listBoards(teamId?: string): Promise<BoardResponse[]> {
  const q = teamId ? `?teamId=${teamId}` : ''
  return apiFetch(`/api/boards${q}`)
}

export async function createBoard(name: string, teamId: string): Promise<BoardResponse> {
  return apiFetch('/api/boards', {
    method: 'POST',
    body: JSON.stringify({ name, teamId }),
  })
}

export async function kanbanOverview(teamId?: string): Promise<KanbanResponse[]> {
  const q = teamId ? `?teamId=${teamId}` : ''
  return apiFetch(`/api/tasks/kanban${q}`)
}

export async function getTask(id: string): Promise<TaskResponse> {
  return apiFetch(`/api/tasks/${id}`)
}

export async function createTask(payload: TaskRequest): Promise<TaskResponse> {
  return apiFetch('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateTask(id: string, payload: TaskRequest): Promise<TaskResponse> {
  return apiFetch(`/api/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function deleteTask(id: string): Promise<void> {
  return apiFetch(`/api/tasks/${id}`, { method: 'DELETE' })
}

export async function changeTaskStatus(
  taskId: string,
  status: TaskStatus,
): Promise<TaskResponse> {
  return apiFetch(`/api/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export async function evaluateTask(
  taskId: string,
  rating: number,
  outcome: 'APPROVED' | 'REJECTED',
  comment?: string,
): Promise<TaskResponse> {
  return apiFetch(`/api/tasks/${taskId}/evaluation`, {
    method: 'POST',
    body: JSON.stringify({ rating, outcome, comment: comment ?? null }),
  })
}

export async function listComments(taskId: string): Promise<CommentResponse[]> {
  return apiFetch(`/api/tasks/${taskId}/comments`)
}

export async function addComment(taskId: string, body: string): Promise<CommentResponse> {
  return apiFetch(`/api/tasks/${taskId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  })
}

export async function getWhatsAppServerStatus(): Promise<{
  configured: boolean
  message: string
}> {
  return apiFetch('/api/admin/whatsapp/status')
}

export async function listWhatsAppInstances(): Promise<WhatsAppInstanceResponse[]> {
  return apiFetch('/api/admin/whatsapp/instances')
}

export async function createWhatsAppInstance(instanceName: string): Promise<{
  id: string
  instanceName: string
  status: string
  pairingCode: string | null
  qrBase64: string | null
  code: string | null
} & QrCodeResponse> {
  return apiFetch('/api/admin/whatsapp/instances', {
    method: 'POST',
    body: JSON.stringify({ instanceName }),
  })
}

export async function getWhatsAppQr(id: string): Promise<QrCodeResponse> {
  return apiFetch(`/api/admin/whatsapp/instances/${id}/qr`)
}

export async function refreshWhatsAppStatus(id: string): Promise<WhatsAppInstanceResponse> {
  return apiFetch(`/api/admin/whatsapp/instances/${id}/refresh-status`, { method: 'POST' })
}

export async function activateWhatsApp(id: string): Promise<WhatsAppInstanceResponse> {
  return apiFetch(`/api/admin/whatsapp/instances/${id}/activate`, { method: 'POST' })
}

export async function disconnectWhatsApp(id: string): Promise<WhatsAppInstanceResponse> {
  return apiFetch(`/api/admin/whatsapp/instances/${id}/disconnect`, { method: 'POST' })
}

export type { Priority }
