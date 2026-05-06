import { vi } from 'vitest'

vi.mock('#repositories/user_repository', () => ({
  default: class UserRepository {},
}))

import AuthService from '#services/auth_service'
import type UserRepository from '#repositories/user_repository'

describe('AuthService', () => {
  it('cria cliente e retorna token no signup', async () => {
    const user = {
      id: 1,
      nome: 'Joao Silva',
      email: 'joao@banif.com',
      cpf: '11111111111',
      role: 'cliente',
    }

    const userRepository = {
      createClient: vi.fn().mockResolvedValue(user),
      createAccessToken: vi.fn().mockResolvedValue({
        value: {
          release: () => 'token-signup',
        },
      }),
    } as unknown as UserRepository

    const authService = new AuthService(userRepository)

    const result = await authService.signup({
      nome: 'Joao Silva',
      email: 'joao@banif.com',
      cpf: '11111111111',
      password: 'password123',
    })

    expect(userRepository.createClient).toHaveBeenCalledWith({
      nome: 'Joao Silva',
      email: 'joao@banif.com',
      cpf: '11111111111',
      password: 'password123',
      role: 'cliente',
    })
    expect(result).toEqual({
      user,
      token: 'token-signup',
    })
  })

  it('valida credenciais e retorna token no login', async () => {
    const user = {
      id: 2,
      nome: 'Maria Souza',
      email: 'maria@banif.com',
      cpf: '22222222222',
      role: 'cliente',
    }

    const userRepository = {
      verifyCredentials: vi.fn().mockResolvedValue(user),
      createAccessToken: vi.fn().mockResolvedValue({
        value: {
          release: () => 'token-login',
        },
      }),
    } as unknown as UserRepository

    const authService = new AuthService(userRepository)

    const result = await authService.login({
      email: 'maria@banif.com',
      password: 'password123',
    })

    expect(userRepository.verifyCredentials).toHaveBeenCalledWith(
      'maria@banif.com',
      'password123'
    )
    expect(result).toEqual({
      user,
      token: 'token-login',
    })
  })
})
