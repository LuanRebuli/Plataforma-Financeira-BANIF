import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/cors'

/**
 * Opcoes de configuracao para ajustar a politica de CORS. As opcoes abaixo
 * estao documentadas no site oficial da documentacao.
 *
 * https://docs.adonisjs.com/guides/security/cors
 */
const corsConfig = defineConfig({
  /**
   * Ativa ou desativa o tratamento de CORS globalmente.
   */
  enabled: true,

  /**
   * Em desenvolvimento, permite qualquer origem para simplificar a integracao
   * local entre front e backend.
   * Em producao, mantenha uma allowlist explicita (vazia por padrao, entao
   * nenhum acesso cross-origin pelo navegador e permitido ate ser configurado).
   */
  origin: app.inDev ? true : [],

  /**
   * Metodos HTTP aceitos para requisicoes cross-origin.
   */
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],

  /**
   * Reflete os headers da requisicao por padrao. Use um array de strings
   * para restringir os headers permitidos.
   */
  headers: true,

  /**
   * Headers da resposta expostos ao navegador.
   */
  exposeHeaders: [],

  /**
   * Permite cookies e headers de autorizacao em requisicoes cross-origin.
   */
  credentials: true,

  /**
   * Mantem em cache a resposta de preflight do CORS por N segundos.
   */
  maxAge: 90,
})

export default corsConfig
