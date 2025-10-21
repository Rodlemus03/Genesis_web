import { Routes, Route, Navigate, Link } from 'react-router-dom'
import Login from './pages/Login'
import Catalog from './pages/Catalog'
import Inventory from './pages/Inventory'
import Sales from './pages/Sales'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import { useAuth } from './state/AuthContext'
import ProductsTamales from './pages/ProductsTamales'
import ProductsBebidas from './pages/ProductsBebidas'
import ProductsCombos from './pages/ProductsCombos'
import Assistant from './pages/Assistant'

export default function App(){
  const { user, logout } = useAuth()
  return (
    <div className="layout">
      <header className="topbar">
        <Link to="/" className="brand">Cazuela Chapina</Link>
        <nav className="nav">
          <Link to="/catalog">Catálogo</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/sales">Ventas</Link>
          <Link to="/inventory">Inventario</Link>
          <Link to="/products/tamales">Tamales</Link>
          <Link to="/products/bebidas">Bebidas</Link>
          <Link to="/products/combos">Combos</Link>
          <Link to="/assistant">Asistente</Link>
        </nav>
        <div className="auth">
          {user ? (
            <>
              <span className="user">{user.email} ({user.role})</span>
              <button onClick={logout}>Salir</button>
            </>
          ) : (
            <Link to="/login">Ingresar</Link>
          )}
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/catalog" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/dashboard" element={<ProtectedRoute minRole="cashier"><Dashboard/></ProtectedRoute>} />
          <Route path="/sales" element={<ProtectedRoute minRole="cashier"><Sales/></ProtectedRoute>} />
          <Route path="/inventory" element={<ProtectedRoute minRole="manager"><Inventory/></ProtectedRoute>} />
          <Route path="/products/tamales" element={<ProtectedRoute minRole="manager"><ProductsTamales/></ProtectedRoute>} />
          <Route path="/products/bebidas" element={<ProtectedRoute minRole="manager"><ProductsBebidas/></ProtectedRoute>} />
          <Route path="/products/combos" element={<ProtectedRoute minRole="manager"><ProductsCombos/></ProtectedRoute>} />
          <Route path="/assistant" element={<ProtectedRoute minRole="manager"><Assistant/></ProtectedRoute>} />
         
          <Route path="*" element={<div>404</div>} />
        </Routes>
      </main>
    </div>
  )
}
