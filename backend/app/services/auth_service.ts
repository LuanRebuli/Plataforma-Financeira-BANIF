import UserRepository from '#repositories/user_repository'
import type User from '#models/user'

export default class AuthService {
  constructor(private readonly userRepository: UserRepository = new UserRepository()) {}

  async signup(payload: AuthService.SignupInput): Promise<AuthService.AuthResult> {
    const user = await this.userRepository.createClient({
      nome: payload.nome,
      email: payload.email,
      cpf: payload.cpf,
      password: payload.password,
      role: 'cliente',
    })

    const token = await this.userRepository.createAccessToken(user)

    return {
      user,
      token: token.value!.release(),
    }
  }

  async login(payload: AuthService.LoginInput): Promise<AuthService.AuthResult> {
    const user = await this.userRepository.verifyCredentials(payload.email, payload.password)
    const token = await this.userRepository.createAccessToken(user)

    return {
      user,
      token: token.value!.release(),
    }
  }

  async logout(user: User): Promise<void> {
    await this.userRepository.revokeAccessToken(user, user.currentAccessToken)
  }
}

export namespace AuthService {
  export type SignupInput = {
    nome: string
    email: string
    cpf: string
    password: string
  }

  export type LoginInput = {
    email: string
    password: string
  }

  export type AuthResult = {
    user: User
    token: string
  }
}
