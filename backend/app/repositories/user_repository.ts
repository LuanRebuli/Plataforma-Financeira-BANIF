import User from '#models/user'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

export type CreateClientPayload = {
  nome: string
  email: string
  cpf: string
  password: string
  role?: 'gerente' | 'cliente'
}

export default class UserRepository {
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
}
