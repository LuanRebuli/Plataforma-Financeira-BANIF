import Investment from '#models/investment'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

export type CreateInvestmentPayload = {
  accountId: number
  tipo: 'poupanca' | 'titulos' | 'acoes'
  valor: number
  status?: 'ativo' | 'resgatado'
}

export default class InvestmentRepository {
  async listByAccountId(accountId: number, trx?: TransactionClientContract) {
    const query = Investment.query().where('account_id', accountId).orderBy('created_at', 'desc')

    if (trx) {
      query.useTransaction(trx)
    }

    return query
  }

  async findById(id: number, trx?: TransactionClientContract) {
    const query = Investment.query()
    if (trx) {
      query.useTransaction(trx)
    }

    return query.where('id', id).first()
  }

  async create(payload: CreateInvestmentPayload, trx?: TransactionClientContract) {
    return Investment.create(
      {
        accountId: payload.accountId,
        tipo: payload.tipo,
        valor: payload.valor,
        status: payload.status ?? 'ativo',
      },
      { client: trx }
    )
  }

  async save(investment: Investment, trx?: TransactionClientContract) {
    if (trx) {
      investment.useTransaction(trx)
    }

    await investment.save()
    return investment
  }
}
