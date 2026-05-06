import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

type UserRole = 'gerente' | 'cliente'

export default class RoleMiddleware {
  async handle(
    ctx: HttpContext,
    next: NextFn,
    options: {
      roles: UserRole[]
    }
  ) {
    const user = ctx.auth.getUserOrFail()

    if (!options.roles.includes(user.role as UserRole)) {
      return ctx.response.forbidden({
        message: 'Voce nao tem permissao para acessar este recurso',
      })
    }

    return next()
  }
}
