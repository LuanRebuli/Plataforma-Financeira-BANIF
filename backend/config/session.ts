import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig, stores } from '@adonisjs/session'

const sessionConfig = defineConfig({
  /**
   * Ativa ou desativa o suporte a sessao globalmente.
   */
  enabled: true,

  /**
   * Nome do cookie que armazena o identificador da sessao.
   */
  cookieName: 'adonis-session',

  /**
   * Quando definido como true, o cookie de id da sessao sera removido
   * assim que o usuario fechar o navegador.
   */
  clearWithBrowser: false,

  /**
   * Define por quanto tempo os dados da sessao devem permanecer ativos
   * sem nenhuma atividade.
   */
  age: '2h',

  /**
   * Configuracao do cookie de sessao e do
   * armazenamento de cookies.
   */
  cookie: {
    /**
     * Restringe o cookie a um caminho de URL. '/' significa todas as rotas.
     */
    path: '/',

    /**
     * Impede o acesso do JavaScript ao cookie no navegador.
     */
    httpOnly: true,

    /**
     * Envia cookies apenas por HTTPS em producao.
     */
    secure: app.inProduction,

    /**
     * Politica cross-site para envio de cookies.
     */
    sameSite: 'lax',
  },

  /**
   * Armazenamento a ser usado. Garanta que a variavel de ambiente
   * seja validada para inferir o nome do armazenamento sem
   * erros.
   */
  store: env.get('SESSION_DRIVER'),

  /**
   * Lista de armazenamentos configurados. Consulte a documentacao
   * para ver a lista de armazenamentos disponiveis e suas configuracoes.
   */
  stores: {
    /**
     * Armazena os dados da sessao dentro de cookies criptografados.
     */
    cookie: stores.cookie(),

    /**
     * Armazena os dados da sessao dentro do banco de dados configurado.
     */
    database: stores.database(),
  },
})

export default sessionConfig
