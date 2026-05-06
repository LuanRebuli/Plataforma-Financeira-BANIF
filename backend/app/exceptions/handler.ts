import app from '@adonisjs/core/services/app'
import { type HttpContext, ExceptionHandler } from '@adonisjs/core/http'

export default class HttpExceptionHandler extends ExceptionHandler {
  /**
   * No modo de depuracao, o tratador de excecoes exibira erros detalhados
   * com stack traces formatados de forma legivel.
   */
  protected debug = !app.inProduction

  /**
   * Este metodo e usado para tratar erros e retornar
   * uma resposta para o cliente.
   */
  async handle(error: unknown, ctx: HttpContext) {
    return super.handle(error, ctx)
  }

  /**
   * Este metodo e usado para reportar erros ao servico de logs ou
   * a um servico externo de monitoramento de erros.
   *
   * @note Voce nao deve tentar enviar uma resposta a partir deste metodo.
   */
  async report(error: unknown, ctx: HttpContext) {
    return super.report(error, ctx)
  }
}
