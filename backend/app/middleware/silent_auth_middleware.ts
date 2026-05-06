import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * O middleware de autenticacao silenciosa pode ser usado como middleware global
 * para verificar silenciosamente se o usuario esta autenticado ou nao.
 *
 * A requisicao continua normalmente, mesmo quando o usuario nao esta autenticado.
 */
export default class SilentAuthMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    await ctx.auth.check()

    return next()
  }
}
