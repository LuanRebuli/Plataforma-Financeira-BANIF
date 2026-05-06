import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/core/http'

/**
 * A chave da aplicacao e usada para criptografar cookies, gerar URLs assinadas
 * e pelo modulo "encryption".
 *
 * O modulo de criptografia falhara ao descriptografar dados se a chave for perdida
 * ou alterada. Por isso, e recomendado manter a chave da aplicacao segura.
 */
export const appKey = env.get('APP_KEY')

/**
 * A URL da aplicacao pode ser usada em varios lugares onde voce precisa criar
 * URLs absolutas para sua aplicacao. Por exemplo, ao enviar emails, as imagens
 * devem usar URLs absolutas.
 */
export const appUrl = env.get('APP_URL')

/**
 * Configuracoes usadas pelo servidor HTTP
 */
export const http = defineConfig({
  /**
   * Gera um identificador unico para cada requisicao recebida.
   * Isso ajuda a correlacionar logs e depurar o fluxo de uma requisicao.
   */
  generateRequestId: true,

  /**
   * Permite simular metodos HTTP pelo parametro "_method" no formulario ou query.
   * Isso permite que formularios HTML chamem rotas PUT/PATCH/DELETE mesmo
   * enviando a requisicao com POST.
   */
  allowMethodSpoofing: false,

  /**
   * Ativar o armazenamento local assincrono permite acessar o contexto HTTP
   * de qualquer lugar da aplicacao.
   */
  useAsyncLocalStorage: false,

  /**
   * A configuracao de redirecionamento controla o comportamento de
   * response.redirect().back() e o encaminhamento da query string.
   */
  redirect: {
    /**
     * Quando ativado, todos os redirecionamentos carregam automaticamente
     * os parametros de query string da requisicao atual para o destino.
     * Use withQs(false) para desativar isso em um redirecionamento especifico.
     */
    forwardQueryString: true,
  },

  /**
   * Gerencia a configuracao de cookies. As configuracoes do cookie de id de sessao
   * sao definidas no arquivo "config/session.ts".
   */
  cookie: {
    /**
     * Restringe o cookie a um dominio especifico.
     * Deixe vazio para usar o host atual.
     */
    domain: '',

    /**
     * Restringe o cookie a um caminho de URL. '/' significa todas as rotas.
     */
    path: '/',

    /**
     * Tempo de vida padrao para cookies gerenciados pela camada HTTP.
     */
    maxAge: '2h',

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
})
