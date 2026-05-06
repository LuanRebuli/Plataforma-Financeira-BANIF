import RoleMiddleware from '#middleware/role_middleware'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

describe('RoleMiddleware', () => {
  it('permite continuar quando o papel do usuario e valido', async () => {
    const middleware = new RoleMiddleware()
    const next = vi.fn(async () => 'ok') as NextFn

    const ctx = {
      auth: {
        getUserOrFail: () => ({ role: 'gerente' }),
      },
      response: {
        forbidden: vi.fn(),
      },
    } as unknown as HttpContext

    const result = await middleware.handle(ctx, next, {
      roles: ['gerente'],
    })

    expect(next).toHaveBeenCalled()
    expect(result).toBe('ok')
  })

  it('bloqueia quando o papel do usuario nao e permitido', async () => {
    const middleware = new RoleMiddleware()
    const forbidden = vi.fn().mockReturnValue({
      message: 'Voce nao tem permissao para acessar este recurso',
    })

    const ctx = {
      auth: {
        getUserOrFail: () => ({ role: 'cliente' }),
      },
      response: {
        forbidden,
      },
    } as unknown as HttpContext

    const result = await middleware.handle(ctx, vi.fn() as NextFn, {
      roles: ['gerente'],
    })

    expect(forbidden).toHaveBeenCalledWith({
      message: 'Voce nao tem permissao para acessar este recurso',
    })
    expect(result).toEqual({
      message: 'Voce nao tem permissao para acessar este recurso',
    })
  })
})
