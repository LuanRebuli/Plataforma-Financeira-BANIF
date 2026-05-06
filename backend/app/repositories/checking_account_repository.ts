import CheckingAccount from '#models/checking_account'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

export type CreateCheckingAccountPayload = {
  userId: number
  numeroConta: string
  numeroAgencia: string
  saldo?: number
}

export default class CheckingAccountRepository {
  async findById(id: number, trx?: TransactionClientContract) {
    const query = CheckingAccount.query()
    if (trx) {
      query.useTransaction(trx)
    }

    return query.where('id', id).first()
  }

  async findByUserId(userId: number, trx?: TransactionClientContract) {
    const query = CheckingAccount.query()
    if (trx) {
      query.useTransaction(trx)
    }

    return query.where('user_id', userId).first()
  }

  async findByNumeroConta(numeroConta: string, trx?: TransactionClientContract) {
    const query = CheckingAccount.query()
    if (trx) {
      query.useTransaction(trx)
    }

    return query.where('numero_conta', numeroConta).first()
  }

  async create(payload: CreateCheckingAccountPayload, trx?: TransactionClientContract) {
    return CheckingAccount.create(
      {
        userId: payload.userId,
        numeroConta: payload.numeroConta,
        numeroAgencia: payload.numeroAgencia,
        saldo: payload.saldo ?? 0,
      },
      { client: trx }
    )
  }

  async save(account: CheckingAccount, trx?: TransactionClientContract) {
    if (trx) {
      account.useTransaction(trx)
    }

    await account.save()
    return account
  }
}
