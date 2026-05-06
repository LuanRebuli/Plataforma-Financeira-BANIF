import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const user = await login({ email, password })
      navigate(`/${user.role}`, { replace: true })
    } catch {
      setError('Nao foi possivel entrar. Confira email e senha.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="app-shell" style={{ display: 'grid', placeItems: 'center', padding: 24 }}>
      <div
        className="surface-card"
        style={{
          width: 'min(1040px, 100%)',
          display: 'grid',
          gridTemplateColumns: '1.1fr 0.9fr',
          overflow: 'hidden',
        }}
      >
        <section
          style={{
            padding: 40,
            background:
              'linear-gradient(135deg, rgba(14,116,144,0.96) 0%, rgba(15,23,42,0.96) 100%)',
            color: '#f8fafc',
          }}
        >
          <div style={{ fontSize: 12, letterSpacing: '0.25em', opacity: 0.7 }}>BANIF</div>
          <h1 style={{ margin: '18px 0 12px', fontSize: '3rem', lineHeight: 1 }}>
            Banco academico com fluxo real de gerente e cliente.
          </h1>
          <p style={{ margin: 0, maxWidth: 420, color: 'rgba(248,250,252,0.78)' }}>
            O backend ja esta pronto para autenticacao, clientes, saldo, extrato, Pix e
            investimentos. Agora o frontend entra no mesmo ritmo.
          </p>
          <div
            style={{
              marginTop: 28,
              display: 'grid',
              gap: 12,
            }}
          >
            {[
              'Gerente administra clientes e investimentos.',
              'Cliente acompanha conta, extrato e Pix.',
              'Respostas ja chegam padronizadas da API.',
            ].map((item) => (
              <div
                key={item}
                style={{
                  padding: '14px 16px',
                  borderRadius: 18,
                  background: 'rgba(255,255,255,0.08)',
                  color: '#e2e8f0',
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </section>

        <section style={{ padding: 40 }}>
          <div style={{ maxWidth: 380, margin: '0 auto' }}>
            <h2 className="section-title">Entrar</h2>
            <p className="section-copy">
              Use um dos usuarios seeded para acessar o painel correto.
            </p>

            <form onSubmit={handleSubmit} style={{ marginTop: 28, display: 'grid', gap: 16 }}>
              <label style={{ display: 'grid', gap: 8 }}>
                <span style={{ fontWeight: 600, color: '#1e293b' }}>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="gerente@banif.com"
                  required
                  style={inputStyle}
                />
              </label>

              <label style={{ display: 'grid', gap: 8 }}>
                <span style={{ fontWeight: 600, color: '#1e293b' }}>Senha</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="password123"
                  required
                  style={inputStyle}
                />
              </label>

              {error ? (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 16,
                    background: '#fee2e2',
                    color: '#991b1b',
                  }}
                >
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  marginTop: 8,
                  border: 'none',
                  borderRadius: 18,
                  padding: '15px 18px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
                  color: '#1f2937',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                {isSubmitting ? 'Entrando...' : 'Acessar o BANIF'}
              </button>
            </form>

            <div
              style={{
                marginTop: 28,
                padding: 18,
                borderRadius: 20,
                background: '#f8fafc',
                border: '1px solid rgba(15, 23, 42, 0.08)',
                color: '#475569',
                fontSize: 14,
              }}
            >
              <strong style={{ color: '#0f172a' }}>Acesso rapido</strong>
              <div style={{ marginTop: 8 }}>Gerente: gerente@banif.com / password123</div>
              <div style={{ marginTop: 6 }}>Cliente: joao@banif.com / password123</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%',
  borderRadius: 16,
  border: '1px solid rgba(148, 163, 184, 0.5)',
  padding: '14px 16px',
  background: '#ffffff',
  color: '#0f172a',
} satisfies React.CSSProperties
