import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'

type ClientItem = {
  id: number
  nome: string
  email: string
  cpf: string
  address: {
    cidade: string
    estado: string
    rua: string
    numero: string
  } | null
  checkingAccount: {
    numeroConta: string
    numeroAgencia: string
    saldo: number
  } | null
}

export default function GerenteDashboardPage() {
  const { user } = useAuth()
  const [clients, setClients] = useState<ClientItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadClients() {
      try {
        const response = await api.get('/clients')
        setClients(response.data?.data ?? [])
      } catch {
        setError('Nao foi possivel carregar os clientes agora.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadClients()
  }, [])

  return (
    <div className="app-shell">
      <div className="page-shell">
        <Sidebar />
        <main className="page-main">
          <section className="surface-card" style={{ padding: 32, marginBottom: 24 }}>
            <h1 className="section-title">Painel do gerente</h1>
            <p className="section-copy">
              {user?.nome}, aqui voce acompanha a base de clientes do BANIF e o estado geral das
              contas correntes.
            </p>
          </section>

          <section className="surface-card" style={{ padding: 28 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 18,
                marginBottom: 20,
              }}
            >
              <div>
                <h2 className="section-title" style={{ fontSize: '1.35rem', marginBottom: 8 }}>
                  Clientes cadastrados
                </h2>
                <p className="section-copy">Lista trazida da API protegida do backend.</p>
              </div>
              <div
                style={{
                  minWidth: 120,
                  padding: '14px 18px',
                  borderRadius: 20,
                  background: '#f8fafc',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: 12, color: '#64748b', textTransform: 'uppercase' }}>
                  Clientes
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#0f172a' }}>
                  {clients.length}
                </div>
              </div>
            </div>

            {isLoading ? <p className="section-copy">Carregando clientes...</p> : null}
            {error ? (
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 18,
                  background: '#fee2e2',
                  color: '#991b1b',
                }}
              >
                {error}
              </div>
            ) : null}

            {!isLoading && !error ? (
              <div style={{ display: 'grid', gap: 14 }}>
                {clients.map((client) => (
                  <article
                    key={client.id}
                    style={{
                      borderRadius: 22,
                      padding: 20,
                      background: '#ffffff',
                      border: '1px solid rgba(148, 163, 184, 0.18)',
                      display: 'grid',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 16,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.05rem' }}>
                          {client.nome}
                        </div>
                        <div style={{ color: '#64748b', fontSize: 14 }}>
                          {client.email} · CPF {client.cpf}
                        </div>
                      </div>
                      <div
                        style={{
                          padding: '10px 14px',
                          borderRadius: 999,
                          background: '#e0f2fe',
                          color: '#0c4a6e',
                          fontWeight: 700,
                        }}
                      >
                        {client.checkingAccount
                          ? `Saldo R$ ${Number(client.checkingAccount.saldo).toFixed(2)}`
                          : 'Sem conta'}
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          borderRadius: 18,
                          padding: '14px 16px',
                          background: '#f8fafc',
                        }}
                      >
                        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
                          Endereco
                        </div>
                        <div style={{ color: '#0f172a', fontWeight: 600 }}>
                          {client.address
                            ? `${client.address.rua}, ${client.address.numero} - ${client.address.cidade}/${client.address.estado}`
                            : 'Endereco nao cadastrado'}
                        </div>
                      </div>
                      <div
                        style={{
                          borderRadius: 18,
                          padding: '14px 16px',
                          background: '#f8fafc',
                        }}
                      >
                        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
                          Conta corrente
                        </div>
                        <div style={{ color: '#0f172a', fontWeight: 600 }}>
                          {client.checkingAccount
                            ? `${client.checkingAccount.numeroAgencia} / ${client.checkingAccount.numeroConta}`
                            : 'Conta nao cadastrada'}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </section>
        </main>
      </div>
    </div>
  )
}
