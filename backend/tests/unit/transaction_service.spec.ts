import { vi } from 'vitest'

const transactionMock = {
  commit: vi.fn(),
  rollback: vi.fn(),
}

vi.mock('#repositories/checking_account_repository', () => ({
  default: class CheckingAccountRepository {},
}))

vi.mock('#repositories/transaction_repository', () => ({
  default: class TransactionRepository {},
}))

vi.mock('@adonisjs/lucid/services/db', () => ({
  default: {
    transaction: vi.fn(async () => transactionMock),
  },
}))

import TransactionService from '#services/transaction_service'
import type CheckingAccountRepository from '#repositories/checking_account_repository'
import type TransactionRepository from '#repositories/transaction_repository'

describe('TransactionService', () => {
  beforeEach(() => {
    transactionMock.commit.mockClear()
    transactionMock.rollback.mockClear()
  })

  it('realiza pix com sucesso e registra as transacoes', async () => {
    const sourceAccount = { id: 1, numeroConta: 'BANIF-00002', saldo: 500 }
    const destinationAccount = { id: 2, numeroConta: 'BANIF-00003', saldo: 200 }

    const checkingAccountRepository = {
      findByUserId: vi.fn().mockResolvedValue(sourceAccount),
      findByNumeroConta: vi.fn().mockResolvedValue(destinationAccount),
      save: vi.fn().mockImplementation(async (account) => account),
    } as unknown as CheckingAccountRepository

    const transactionRepository = {
      createMany: vi.fn().mockResolvedValue([]),
    } as unknown as TransactionRepository

    const service = new TransactionService(checkingAccountRepository, transactionRepository)

    const result = await service.sendPix({
      userId: 10,
      numeroContaDestino: 'BANIF-00003',
      valor: 100,
    })

    expect(result.ok).toBe(true)
    expect(sourceAccount.saldo).toBe(400)
    expect(destinationAccount.saldo).toBe(300)
    expect(checkingAccountRepository.save).toHaveBeenCalledTimes(2)
    expect(transactionRepository.createMany).toHaveBeenCalled()
    expect(transactionMock.commit).toHaveBeenCalled()
    expect(transactionMock.rollback).not.toHaveBeenCalled()
  })

  it('bloqueia pix quando nao ha saldo suficiente', async () => {
    const sourceAccount = { id: 1, numeroConta: 'BANIF-00002', saldo: 50 }
    const destinationAccount = { id: 2, numeroConta: 'BANIF-00003', saldo: 200 }

    const checkingAccountRepository = {
      findByUserId: vi.fn().mockResolvedValue(sourceAccount),
      findByNumeroConta: vi.fn().mockResolvedValue(destinationAccount),
      save: vi.fn(),
    } as unknown as CheckingAccountRepository

    const transactionRepository = {
      createMany: vi.fn(),
    } as unknown as TransactionRepository

    const service = new TransactionService(checkingAccountRepository, transactionRepository)

    const result = await service.sendPix({
      userId: 10,
      numeroContaDestino: 'BANIF-00003',
      valor: 100,
    })

    expect(result).toEqual({
      ok: false,
      reason: 'INSUFFICIENT_FUNDS',
    })
    expect(checkingAccountRepository.save).not.toHaveBeenCalled()
    expect(transactionRepository.createMany).not.toHaveBeenCalled()
    expect(transactionMock.rollback).toHaveBeenCalled()
  })
})
