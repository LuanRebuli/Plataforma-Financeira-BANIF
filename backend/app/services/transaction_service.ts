import db from '@adonisjs/lucid/services/db'
import CheckingAccountRepository from '#repositories/checking_account_repository'
import TransactionRepository from '#repositories/transaction_repository'

export default class TransactionService {
  constructor(
    private readonly checkingAccountRepository: CheckingAccountRepository = new CheckingAccountRepository(),
    private readonly transactionRepository: TransactionRepository = new TransactionRepository()
  ) {}

  async sendPix(
    payload: TransactionService.SendPixInput
  ): Promise<TransactionService.SendPixResult> {
    const trx = await db.transaction()

    try {
      const sourceAccount = await this.checkingAccountRepository.findByUserId(payload.userId, trx)
      if (!sourceAccount) {
        await trx.rollback()
        return { ok: false, reason: 'SOURCE_ACCOUNT_NOT_FOUND' }
      }

      const destinationAccount = await this.checkingAccountRepository.findByNumeroConta(
        payload.numeroContaDestino,
        trx
      )

      if (!destinationAccount) {
        await trx.rollback()
        return { ok: false, reason: 'DESTINATION_ACCOUNT_NOT_FOUND' }
      }

      if (sourceAccount.id === destinationAccount.id) {
        await trx.rollback()
        return { ok: false, reason: 'SAME_ACCOUNT_TRANSFER' }
      }

      const sourceBalance = Number(sourceAccount.saldo ?? 0)
      const destinationBalance = Number(destinationAccount.saldo ?? 0)

      if (sourceBalance < payload.valor) {
        await trx.rollback()
        return { ok: false, reason: 'INSUFFICIENT_FUNDS' }
      }

      sourceAccount.saldo = sourceBalance - payload.valor
      destinationAccount.saldo = destinationBalance + payload.valor

      await this.checkingAccountRepository.save(sourceAccount, trx)
      await this.checkingAccountRepository.save(destinationAccount, trx)

      await this.transactionRepository.createMany(
        [
          {
            accountId: sourceAccount.id,
            tipo: 'pix_envio',
            valor: payload.valor,
            descricao: `Pix enviado para a conta ${destinationAccount.numeroConta}`,
          },
          {
            accountId: destinationAccount.id,
            tipo: 'pix_recebimento',
            valor: payload.valor,
            descricao: `Pix recebido da conta ${sourceAccount.numeroConta}`,
          },
        ],
        trx
      )

      await trx.commit()

      return {
        ok: true,
        sourceAccount,
        destinationAccount,
      }
    } catch (error) {
      await trx.rollback()
      throw error
    }
  }
}

export namespace TransactionService {
  export type SendPixInput = {
    userId: number
    numeroContaDestino: string
    valor: number
  }

  export type SendPixResult =
    | {
        ok: true
        sourceAccount: Awaited<ReturnType<CheckingAccountRepository['findByUserId']>>
        destinationAccount: Awaited<ReturnType<CheckingAccountRepository['findByNumeroConta']>>
      }
    | {
        ok: false
        reason:
          | 'SOURCE_ACCOUNT_NOT_FOUND'
          | 'DESTINATION_ACCOUNT_NOT_FOUND'
          | 'SAME_ACCOUNT_TRANSFER'
          | 'INSUFFICIENT_FUNDS'
      }
}
