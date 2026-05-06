import { defineConfig } from '@adonisjs/shield'

const shieldConfig = defineConfig({
  /**
   * Configura as politicas de CSP da sua aplicacao. Consulte a documentacao
   * para saber mais.
   */
  csp: {
    /**
     * Ativa o header Content-Security-Policy.
     */
    enabled: false,

    /**
     * Diretivas de CSP por recurso.
     */
    directives: {},

    /**
     * Reporta violacoes sem bloquear recursos.
     */
    reportOnly: false,
  },

  /**
   * Configura as opcoes de protecao contra CSRF. Consulte a documentacao
   * para saber mais.
   */
  csrf: {
    /**
     * Ativa a verificacao do token CSRF para requisicoes que alteram estado.
     */
    enabled: false,

    /**
     * Padroes de rota a serem excluidos das verificacoes de CSRF.
     * Isso e util para webhooks externos ou endpoints de API.
     */
    exceptRoutes: [],

    /**
     * Expoe um cookie XSRF-TOKEN criptografado para clientes HTTP do frontend.
     */
    enableXsrfCookie: true,

    /**
     * Metodos HTTP protegidos pela validacao de CSRF.
     */
    methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
  },

  /**
   * Controla como seu site pode ser incorporado dentro de
   * iframes.
   */
  xFrame: {
    /**
     * Ativa o header X-Frame-Options.
     */
    enabled: true,

    /**
     * Bloqueia todas as tentativas de enquadramento. O valor padrao e DENY.
     */
    action: 'DENY',
  },

  /**
   * Obriga o navegador a sempre usar HTTPS.
   */
  hsts: {
    /**
     * Ativa o header Strict-Transport-Security.
     */
    enabled: true,

    /**
     * Duracao da politica HSTS lembrada pelos navegadores.
     */
    maxAge: '180 days',
  },

  /**
   * Impede que navegadores tentem adivinhar tipos de conteudo e faz com que
   * dependam apenas do header content-type da resposta.
   */
  contentTypeSniffing: {
    /**
     * Ativa X-Content-Type-Options: nosniff.
     */
    enabled: true,
  },
})

export default shieldConfig
