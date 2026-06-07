import { useAuthStore } from '../store/authStore'
import { UserRole } from '../types'

const ROLE_HIERARCHY: Record<UserRole, number> = {
  administrator: 100,
  warehouse_manager: 80,
  rfid_supervisor: 60,
  receiving_operator: 50,
  shipping_operator: 50,
  security_officer: 40,
  auditor: 30,
  read_only: 10,
}

export function usePermissions() {
  const { user } = useAuthStore()

  const hasRole = (...roles: UserRole[]) => {
    if (!user) return false
    return roles.includes(user.role as UserRole)
  }

  const isAdmin = () => hasRole('administrator')
  const isManager = () => hasRole('administrator', 'warehouse_manager')
  const canEditInventory = () => hasRole('administrator', 'warehouse_manager', 'receiving_operator', 'shipping_operator')
  const canManageRFID = () => hasRole('administrator', 'rfid_supervisor')
  const canViewReports = () => !hasRole('read_only') || true  // all can view

  const hasMinRole = (minRole: UserRole) => {
    if (!user) return false
    return ROLE_HIERARCHY[user.role as UserRole] >= ROLE_HIERARCHY[minRole]
  }

  return { hasRole, isAdmin, isManager, canEditInventory, canManageRFID, canViewReports, hasMinRole, user }
}
