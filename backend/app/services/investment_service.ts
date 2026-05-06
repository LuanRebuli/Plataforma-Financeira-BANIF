import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import CheckingAccountRepository from '#repositories/checking_account_repository'
import InvestmentRepository from '#repositories/investment_repository'
import TransactionRepository from '#repositories/transaction_repository'
import type User from '#models/user'

export default class InvestmentService {
  constructor(
    private readonly checkingAccountRepository: CheckingAccountRepository = new CheckingAccountRepository(),
    private readonly investmentRepository: InvestmentRepository = new InvestmentRepository(),
    private readonly transactionRepository: TransactionRepository = new TransactionRepository()
  ) {}

  async listByUserId(userId: number) {
    const account = await this.checkingAccountRepository.findByUserId(userId)
    if (!account) {
      return null
    }

    const investments = await this.investmentRepository.listByAccountId(account.id)

    return {
      account,
      investments,
    }
  }

  async createInvestment(
    user: User,
    payload: InvestmentService.CreateInvestmentInput
  ): Promise<InvestmentService.CreateInvestmentResult> {
    const trx = await db.transaction()

    try {
      let accountId: number | undefined

      if (user.role === 'cliente') {
        if (payload.tipo !== 'poupanca') {
          await trx.rollback()
          return { ok: false, reason: 'CLIENT_INVALID_TYPE' }
        }

        const ownAccount = await this.checkingAccountRepository.findByUserId(user.id, trx)
        if (!ownAccount) {
          await trx.rollback()
          return { ok: false, reason: 'ACCOUNT_NOT_FOUND' }
        }

        accountId = ownAccount.id
      } else {
        if (!payload.accountId) {
          await trx.rollback()
          return { ok: false, reason: 'TARGET_ACCOUNT_REQUIRED' }
        }

        if (payload.tipo === 'poupanca') {
          await trx.rollback()
          return { ok: false, reason: 'MANAGER_INVALID_TYPE' }
        }

        accountId = payload.accountId
      }

      const account = await this.checkingAccountRepository.findById(accountId, trx)
      if (!account) {
        await trx.rollback()
        return { ok: false, reason: 'ACCOUNT_NOT_FOUND' }
      }

      const currentBalance = Number(account.saldo ?? 0)
      if (currentBalance < payload.valor) {
        await trx.rollback()
        return { ok: false, reason: 'INSUFFICIENT_FUNDS' }
      }

      account.saldo = currentBalance - payload.valor
      await this.checkingAccountRepository.save(account, trx)

      const investment = await this.investmentRepository.create(
        {
          accountId: account.id,
          tipo: payload.tipo,
          valor: payload.valor,
          status: 'ativo',
        },
        trx
      )

      await this.transactionRepository.create(
        {
          accountId: account.id,
          tipo: 'aplicacao',
          valor: payload.valor,
          descricao: `Aplicacao em ${payload.tipo}`,
        },
        trx
      )

      await trx.commit()

      return {
        ok: true,
        account,
        investment,
      }
    } catch (error) {
      await trx.rollback()
      throw error
    }
  }

  async redeemInvestment(
    user: User,
    investmentId: number
  ): Promise<InvestmentService.RedeemInvestmentResult> {
    const trx = await db.transaction()

    try {
      const ownAccount = await this.checkingAccountRepository.findByUserId(user.id, trx)
      if (!ownAccount) {
        await trx.rollback()
        return { ok: false, reason: 'ACCOUNT_NOT_FOUND' }
      }

      const investment = await this.investmentRepository.findById(investmentId, trx)
      if (!investment) {
        await trx.rollback()
        return { ok: false, reason: 'INVESTMENT_NOT_FOUND' }
      }

      if (investment.accountId !== ownAccount.id) {
        await trx.rollback()
        return { ok: false, reason: 'FORBIDDEN' }
      }

      if (investment.status !== 'ativo') {
        await trx.rollback()
        return { ok: false, reason: 'INVESTMENT_ALREADY_REDEEMED' }
      }

      ownAccount.saldo = Number(ownAccount.saldo ?? 0) + Number(investment.valor)
      investment.status = 'resgatado'
      investment.resgatadoAt = DateTime.now()

      await this.checkingAccountRepository.save(ownAccount, trx)
      await this.investmentRepository.save(investment, trx)

      await this.transactionRepository.create(
        {
          accountId: ownAccount.id,
          tipo: 'resgate',
          valor: Number(investment.valor),
          descricao: `Resgate de ${investment.tipo}`,
        },
        trx
      )

      await trx.commit()

      return {
        ok: true,
        account: ownAccount,
        investment,
      }
    } catch (error) {
      await trx.rollback()
      throw error
    }
  }
}

export namespace InvestmentService {
  export type CreateInvestmentInput = {
    tipo: 'poupanca' | 'titulos' | 'acoes'
    valor: number
    accountId?: number
  }

  export type CreateInvestmentResult =
    | {
        ok: true
        account: Awaited<ReturnType<CheckingAccountRepository['findById']>>
        investment: Awaited<ReturnType<InvestmentRepository['findById']>>
      }
    | {
        ok: false
        reason:
          | 'CLIENT_INVALID_TYPE'
          | 'MANAGER_INVALID_TYPE'
          | 'TARGET_ACCOUNT_REQUIRED'
          | 'ACCOUNT_NOT_FOUND'
          | 'INSUFFICIENT_FUNDS'
      }

  export type RedeemInvestmentResult =
    | {
        ok: true
        account: Awaited<ReturnType<CheckingAccountRepository['findByUserId']>>
        investment: Awaited<ReturnType<InvestmentRepository['findById']>>
      }
    | {
        ok: false
        reason:
          | 'ACCOUNT_NOT_FOUND'
          | 'INVESTMENT_NOT_FOUND'
          | 'FORBIDDEN'
          | 'INVESTMENT_ALREADY_REDEEMED'
      }
}
