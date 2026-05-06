import { defineConfig } from '@adonisjs/core/bodyparser'

const bodyParserConfig = defineConfig({
  /**
   * Faz o parse do corpo da requisicao para estes metodos HTTP.
   * Mantenha isso alinhado com os metodos que recebem payload nas suas rotas.
   */
  allowedMethods: ['POST', 'PUT', 'PATCH', 'DELETE'],

  /**
   * Configuracao do parser para o content-type
   * "application/x-www-form-urlencoded".
   */
  form: {
    /**
     * Normaliza valores de string vazia para null.
     */
    convertEmptyStringsToNull: true,

    /**
     * Tipos de conteudo tratados pelo parser de formulario.
     */
    types: ['application/x-www-form-urlencoded'],
  },

  /**
   * Configuracao do parser JSON.
   */
  json: {
    /**
     * Normaliza valores de string vazia para null.
     */
    convertEmptyStringsToNull: true,

    /**
     * Tipos de conteudo tratados pelo parser JSON.
     */
    types: [
      'application/json',
      'application/json-patch+json',
      'application/vnd.api+json',
      'application/csp-report',
    ],
  },

  /**
   * Configuracao do parser para o content-type "multipart/form-data".
   * Uploads de arquivos sao tratados pelo parser multipart.
   */
  multipart: {
    /**
     * Processa automaticamente os arquivos enviados no diretorio temporario do sistema.
     */
    autoProcess: true,

    /**
     * Normaliza valores de string vazia para null.
     */
    convertEmptyStringsToNull: true,

    /**
     * Rotas em que o processamento multipart e feito manualmente.
     */
    processManually: [],

    /**
     * Tamanho maximo de payload aceito para requisicoes multipart.
     */
    limit: '20mb',

    /**
     * Tipos de conteudo tratados pelo parser multipart.
     */
    types: ['multipart/form-data'],
  },
})

export default bodyParserConfig
