import { NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const gerenteLinks = [{ to: '/gerente', label: 'Clientes' }]
const clienteLinks = [
  { to: '/cliente', label: 'Minha Conta' },
  { to: '/cliente/extrato', label: 'Extrato' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()

  const links = user?.role === 'gerente' ? gerenteLinks : clienteLinks

  return (
    <aside
      style={{
        padding: 24,
        borderRight: '1px solid rgba(15, 23, 42, 0.08)',
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
        color: '#f8fafc',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          height: '100%',
        }}
      >
        <div
          style={{
            padding: 18,
            borderRadius: 24,
            background: 'rgba(255,255,255,0.08)',
          }}
        >
          <div style={{ fontSize: 12, letterSpacing: '0.22em', opacity: 0.76 }}>BANIF</div>
          <div style={{ marginTop: 12, fontSize: 22, fontWeight: 700 }}>{user?.nome}</div>
          <div style={{ marginTop: 6, fontSize: 14, opacity: 0.78 }}>{user?.role}</div>
        </div>

        <nav style={{ display: 'grid', gap: 10 }}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              style={({ isActive }) => ({
                padding: '14px 16px',
                borderRadius: 18,
                background: isActive ? '#f59e0b' : 'rgba(255,255,255,0.06)',
                color: isActive ? '#1f2937' : '#f8fafc',
                fontWeight: 600,
              })}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => void logout()}
          style={{
            marginTop: 'auto',
            border: 'none',
            borderRadius: 18,
            padding: '14px 16px',
            background: 'rgba(248, 113, 113, 0.18)',
            color: '#fee2e2',
            cursor: 'pointer',
            fontWeight: 700,
          }}
        >
          Sair
        </button>
      </div>
    </aside>
  )
}
