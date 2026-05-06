import Transaction from '#models/transaction'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

export type CreateTransactionPayload = {
  accountId: number
  tipo: 'deposito' | 'saque' | 'pix_envio' | 'pix_recebimento' | 'aplicacao' | 'resgate'
  valor: number
  descricao: string
}

export default class TransactionRepository {
  async listByAccountId(accountId: number, trx?: TransactionClientContract) {
    const query = Transaction.query().where('account_id', accountId).orderBy('created_at', 'desc')

    if (trx) {
      query.useTransaction(trx)
    }

    return query
  }

  async create(payload: CreateTransactionPayload, trx?: TransactionClientContract) {
    return Transaction.create(
      {
        accountId: payload.accountId,
        tipo: payload.tipo,
        valor: payload.valor,
        descricao: payload.descricao,
      },
      { client: trx }
    )
  }

  async createMany(payloads: CreateTransactionPayload[], trx?: TransactionClientContract) {
    return Transaction.createMany(
      payloads.map((payload) => ({
        accountId: payload.accountId,
        tipo: payload.tipo,
        valor: payload.valor,
        descricao: payload.descricao,
      })),
      { client: trx }
    )
  }
}
