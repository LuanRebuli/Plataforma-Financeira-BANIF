import { DateTime } from 'luxon'
import { vi } from 'vitest'

const transactionMock = {
  commit: vi.fn(),
  rollback: vi.fn(),
}

vi.mock('#repositories/checking_account_repository', () => ({
  default: class CheckingAccountRepository {},
}))

vi.mock('#repositories/investment_repository', () => ({
  default: class InvestmentRepository {},
}))

vi.mock('#repositories/transaction_repository', () => ({
  default: class TransactionRepository {},
}))

vi.mock('@adonisjs/lucid/services/db', () => ({
  default: {
    transaction: vi.fn(async () => transactionMock),
  },
}))

import InvestmentService from '#services/investment_service'
import type CheckingAccountRepository from '#repositories/checking_account_repository'
import type InvestmentRepository from '#repositories/investment_repository'
import type TransactionRepository from '#repositories/transaction_repository'

describe('InvestmentService', () => {
  beforeEach(() => {
    transactionMock.commit.mockClear()
    transactionMock.rollback.mockClear()
  })

  it('bloqueia cliente tentando aplicar algo diferente de poupanca', async () => {
    const service = new InvestmentService(
      {} as CheckingAccountRepository,
      {} as InvestmentRepository,
      {} as TransactionRepository
    )

    const result = await service.createInvestment(
      {
        id: 1,
        role: 'cliente',
      } as never,
      {
        tipo: 'acoes',
        valor: 100,
      }
    )

    expect(result).toEqual({
      ok: false,
      reason: 'CLIENT_INVALID_TYPE',
    })
    expect(transactionMock.rollback).toHaveBeenCalled()
  })

  it('bloqueia gerente sem accountId ao aplicar investimento', async () => {
    const service = new InvestmentService(
      {} as CheckingAccountRepository,
      {} as InvestmentRepository,
      {} as TransactionRepository
    )

    const result = await service.createInvestment(
      {
        id: 2,
        role: 'gerente',
      } as never,
      {
        tipo: 'titulos',
        valor: 100,
      }
    )

    expect(result).toEqual({
      ok: false,
      reason: 'TARGET_ACCOUNT_REQUIRED',
    })
    expect(transactionMock.rollback).toHaveBeenCalled()
  })

  it('aplica investimento com sucesso e registra a movimentacao', async () => {
    const account = {
      id: 10,
      saldo: 1000,
      numeroConta: 'BANIF-00010',
    }

    const investment = {
      id: 50,
      tipo: 'poupanca',
      valor: 200,
      status: 'ativo',
      createdAt: DateTime.now(),
    }

    const checkingAccountRepository = {
      findByUserId: vi.fn().mockResolvedValue(account),
      findById: vi.fn().mockResolvedValue(account),
      save: vi.fn().mockResolvedValue(account),
    } as unknown as CheckingAccountRepository

    const investmentRepository = {
      create: vi.fn().mockResolvedValue(investment),
    } as unknown as InvestmentRepository

    const transactionRepository = {
      create: vi.fn().mockResolvedValue({}),
    } as unknown as TransactionRepository

    const service = new InvestmentService(
      checkingAccountRepository,
      investmentRepository,
      transactionRepository
    )

    const result = await service.createInvestment(
      {
        id: 10,
        role: 'cliente',
      } as never,
      {
        tipo: 'poupanca',
        valor: 200,
      }
    )

    expect(result.ok).toBe(true)
    expect(account.saldo).toBe(800)
    expect(checkingAccountRepository.save).toHaveBeenCalled()
    expect(investmentRepository.create).toHaveBeenCalled()
    expect(transactionRepository.create).toHaveBeenCalledWith(
      {
        accountId: 10,
        tipo: 'aplicacao',
        valor: 200,
        descricao: 'Aplicacao em poupanca',
      },
      transactionMock
    )
    expect(transactionMock.commit).toHaveBeenCalled()
  })

  it('resgata investimento proprio com sucesso', async () => {
    const account = {
      id: 10,
      saldo: 800,
      numeroConta: 'BANIF-00010',
    }

    const investment = {
      id: 60,
      accountId: 10,
      tipo: 'poupanca',
      valor: 200,
      status: 'ativo',
      resgatadoAt: null,
    }

    const checkingAccountRepository = {
      findByUserId: vi.fn().mockResolvedValue(account),
      save: vi.fn().mockResolvedValue(account),
    } as unknown as CheckingAccountRepository

    const investmentRepository = {
      findById: vi.fn().mockResolvedValue(investment),
      save: vi.fn().mockResolvedValue(investment),
    } as unknown as InvestmentRepository

    const transactionRepository = {
      create: vi.fn().mockResolvedValue({}),
    } as unknown as TransactionRepository

    const service = new InvestmentService(
      checkingAccountRepository,
      investmentRepository,
      transactionRepository
    )

    const result = await service.redeemInvestment(
      {
        id: 10,
        role: 'cliente',
      } as never,
      60
    )

    expect(result.ok).toBe(true)
    expect(account.saldo).toBe(1000)
    expect(investment.status).toBe('resgatado')
    expect(investment.resgatadoAt).not.toBeNull()
    expect(transactionRepository.create).toHaveBeenCalledWith(
      {
        accountId: 10,
        tipo: 'resgate',
        valor: 200,
        descricao: 'Resgate de poupanca',
      },
      transactionMock
    )
    expect(transactionMock.commit).toHaveBeenCalled()
  })
})
