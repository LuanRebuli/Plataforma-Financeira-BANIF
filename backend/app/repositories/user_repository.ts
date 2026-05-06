import User from '#models/user'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { AccessToken } from '@adonisjs/auth/access_tokens'

export type CreateClientPayload = {
  nome: string
  email: string
  cpf: string
  password: string
  role?: 'gerente' | 'cliente'
}

export default class UserRepository {
  async verifyCredentials(email: string, password: string) {
    return User.verifyCredentials(email, password)
  }

  async findById(id: number, trx?: TransactionClientContract) {
    const query = User.query()
    if (trx) {
      query.useTransaction(trx)
    }

    return query.where('id', id).first()
  }

  async listClients(trx?: TransactionClientContract) {
    const query = User.query()
      .where('role', 'cliente')
      .preload('address')
      .preload('checkingAccount')
      .orderBy('nome', 'asc')

    if (trx) {
      query.useTransaction(trx)
    }

    return query
  }

  async createClient(payload: CreateClientPayload, trx?: TransactionClientContract) {
    return User.create(
      {
        ...payload,
        role: payload.role ?? 'cliente',
      },
      { client: trx }
    )
  }

  async createAccessToken(user: User) {
    return User.accessTokens.create(user)
  }

  async revokeAccessToken(user: User, accessToken?: AccessToken) {
    if (!accessToken) {
      return
    }

    await User.accessTokens.delete(user, accessToken.identifier)
  }
}
