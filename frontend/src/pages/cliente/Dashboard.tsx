import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'

type Balance = {
  id: number
  numeroConta: string
  numeroAgencia: string
  saldo: number
}

type StatementItem = {
  id: number
  tipo: string
  valor: number
  descricao: string
  createdAt: string
}

export default function ClienteDashboardPage() {
  const { user } = useAuth()
  const [balance, setBalance] = useState<Balance | null>(null)
  const [statement, setStatement] = useState<StatementItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [balanceResponse, statementResponse] = await Promise.all([
          api.get('/accounts/balance'),
          api.get('/accounts/statement'),
        ])

        setBalance(balanceResponse.data?.data ?? null)
        setStatement(statementResponse.data?.data ?? [])
      } catch {
        setError('Nao foi possivel carregar os dados da conta.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadDashboard()
  }, [])

  return (
    <div className="app-shell">
      <div className="page-shell">
        <Sidebar />
        <main className="page-main">
          <section className="surface-card" style={{ padding: 32, marginBottom: 24 }}>
            <h1 className="section-title">Painel do cliente</h1>
            <p className="section-copy">
              {user?.nome}, sua conta ja esta ligada ao backend do BANIF e os dados abaixo sao
              carregados da API autenticada.
            </p>
          </section>

          {isLoading ? <p className="section-copy">Carregando conta...</p> : null}
          {error ? (
            <div
              className="surface-card"
              style={{
                padding: 20,
                background: '#fee2e2',
                color: '#991b1b',
              }}
            >
              {error}
            </div>
          ) : null}

          {!isLoading && !error && balance ? (
            <>
              <section
                className="surface-card"
                style={{
                  padding: 30,
                  marginBottom: 24,
                  background:
                    'linear-gradient(135deg, rgba(15,23,42,0.96) 0%, rgba(14,116,144,0.94) 100%)',
                  color: '#f8fafc',
                }}
              >
                <div style={{ fontSize: 12, letterSpacing: '0.25em', opacity: 0.7 }}>
                  SALDO DISPONIVEL
                </div>
                <div style={{ marginTop: 14, fontSize: '3rem', fontWeight: 900 }}>
                  R$ {Number(balance.saldo).toFixed(2)}
                </div>
                <div style={{ marginTop: 12, color: 'rgba(248,250,252,0.78)' }}>
                  Agencia {balance.numeroAgencia} · Conta {balance.numeroConta}
                </div>
              </section>

              <section className="surface-card" style={{ padding: 28 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 16,
                    marginBottom: 18,
                  }}
                >
                  <div>
                    <h2 className="section-title" style={{ fontSize: '1.35rem', marginBottom: 8 }}>
                      Extrato recente
                    </h2>
                    <p className="section-copy">Ultimas movimentacoes da sua conta.</p>
                  </div>
                  <Link
                    to="/cliente/extrato"
                    style={{
                      padding: '12px 16px',
                      borderRadius: 16,
                      background: '#f59e0b',
                      color: '#1f2937',
                      fontWeight: 700,
                    }}
                  >
                    Ver extrato completo
                  </Link>
                </div>

                <div style={{ display: 'grid', gap: 12 }}>
                  {statement.slice(0, 5).map((item) => {
                    const isPositive = ['deposito', 'pix_recebimento', 'resgate'].includes(item.tipo)

                    return (
                      <article
                        key={item.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 18,
                          padding: '16px 18px',
                          borderRadius: 18,
                          background: '#ffffff',
                          border: '1px solid rgba(148, 163, 184, 0.16)',
                        }}
                      >
                        <div>
                          <div style={{ color: '#0f172a', fontWeight: 700 }}>{item.descricao}</div>
                          <div style={{ color: '#64748b', fontSize: 14 }}>
                            {new Date(item.createdAt).toLocaleString('pt-BR')} · {item.tipo}
                          </div>
                        </div>
                        <div
                          style={{
                            fontWeight: 800,
                            color: isPositive ? '#15803d' : '#b91c1c',
                          }}
                        >
                          {isPositive ? '+' : '-'} R$ {Number(item.valor).toFixed(2)}
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>
            </>
          ) : null}
        </main>
      </div>
    </div>
  )
}
