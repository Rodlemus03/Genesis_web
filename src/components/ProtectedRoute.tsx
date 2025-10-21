import { Navigate } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'

const rank = { cashier:1, manager:2, admin:3 }

export default function ProtectedRoute({ children, minRole }:{ children:React.ReactNode; minRole:'cashier'|'manager'|'admin' }){
  const { user } = useAuth()
  if(!user) return <Navigate to="/login" replace />
  if(rank[user.role] < rank[minRole]) return <Navigate to="/" replace />
  return <>{children}</>
}
