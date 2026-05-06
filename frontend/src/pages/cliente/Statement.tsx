import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../services/api'

type StatementItem = {
  id: number
  tipo: string
  valor: number
  descricao: string
  createdAt: string
}

export default function ClienteStatementPage() {
  const [statement, setStatement] = useState<StatementItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadStatement() {
      try {
        const response = await api.get('/accounts/statement')
        setStatement(response.data?.data ?? [])
      } catch {
        setError('Nao foi possivel carregar o extrato.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadStatement()
  }, [])

  return (
    <div className="app-shell">
      <div className="page-shell">
        <Sidebar />
        <main className="page-main">
          <section className="surface-card" style={{ padding: 32, marginBottom: 24 }}>
            <h1 className="section-title">Extrato completo</h1>
            <p className="section-copy">
              Todas as movimentacoes da sua conta autenticada no BANIF.
            </p>
          </section>

          {isLoading ? <p className="section-copy">Carregando extrato...</p> : null}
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

          {!isLoading && !error ? (
            <section className="surface-card" style={{ padding: 28 }}>
              <div style={{ display: 'grid', gap: 12 }}>
                {statement.map((item) => {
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
          ) : null}
        </main>
      </div>
    </div>
  )
}
