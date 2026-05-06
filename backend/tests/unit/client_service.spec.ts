import { vi } from 'vitest'

const transactionMock = {
  commit: vi.fn(),
  rollback: vi.fn(),
}

vi.mock('#repositories/user_repository', () => ({
  default: class UserRepository {},
}))

vi.mock('#repositories/address_repository', () => ({
  default: class AddressRepository {},
}))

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

import ClientService from '#services/client_service'
import type UserRepository from '#repositories/user_repository'
import type AddressRepository from '#repositories/address_repository'
import type CheckingAccountRepository from '#repositories/checking_account_repository'
import type TransactionRepository from '#repositories/transaction_repository'

describe('ClientService', () => {
  beforeEach(() => {
    transactionMock.commit.mockClear()
    transactionMock.rollback.mockClear()
  })

  it('cria cliente completo e registra deposito inicial quando saldoInicial > 0', async () => {
    const userRepository = {
      createClient: vi.fn().mockResolvedValue({
        id: 7,
        nome: 'Novo Cliente',
        email: 'novo@banif.com',
        cpf: '33333333333',
        role: 'cliente',
      }),
    } as unknown as UserRepository

    const addressRepository = {
      create: vi.fn().mockResolvedValue({
        id: 20,
        cidade: 'Curitiba',
        estado: 'PR',
        rua: 'Rua A',
        numero: '10',
      }),
    } as unknown as AddressRepository

    const checkingAccountRepository = {
      create: vi.fn().mockResolvedValue({
        id: 30,
        numeroConta: 'BANIF-00007',
        numeroAgencia: '0001',
        saldo: 1500,
      }),
    } as unknown as CheckingAccountRepository

    const transactionRepository = {
      create: vi.fn().mockResolvedValue({
        id: 40,
      }),
    } as unknown as TransactionRepository

    const service = new ClientService(
      userRepository,
      addressRepository,
      checkingAccountRepository,
      transactionRepository
    )

    const result = await service.createClient({
      nome: 'Novo Cliente',
      email: 'novo@banif.com',
      cpf: '33333333333',
      password: 'password123',
      cidade: 'Curitiba',
      estado: 'PR',
      rua: 'Rua A',
      numero: '10',
      saldoInicial: 1500,
    })

    expect(userRepository.createClient).toHaveBeenCalled()
    expect(addressRepository.create).toHaveBeenCalled()
    expect(checkingAccountRepository.create).toHaveBeenCalledWith(
      {
        userId: 7,
        numeroConta: 'BANIF-00007',
        numeroAgencia: '0001',
        saldo: 1500,
      },
      transactionMock
    )
    expect(transactionRepository.create).toHaveBeenCalledWith(
      {
        accountId: 30,
        tipo: 'deposito',
        valor: 1500,
        descricao: 'Deposito inicial da conta',
      },
      transactionMock
    )
    expect(transactionMock.commit).toHaveBeenCalled()
    expect(result.account.numeroConta).toBe('BANIF-00007')
  })

  it('nao registra deposito inicial quando saldoInicial e zero', async () => {
    const userRepository = {
      createClient: vi.fn().mockResolvedValue({
        id: 8,
        nome: 'Cliente Zero',
      }),
    } as unknown as UserRepository

    const addressRepository = {
      create: vi.fn().mockResolvedValue({
        id: 21,
      }),
    } as unknown as AddressRepository

    const checkingAccountRepository = {
      create: vi.fn().mockResolvedValue({
        id: 31,
        numeroConta: 'BANIF-00008',
        saldo: 0,
      }),
    } as unknown as CheckingAccountRepository

    const transactionRepository = {
      create: vi.fn(),
    } as unknown as TransactionRepository

    const service = new ClientService(
      userRepository,
      addressRepository,
      checkingAccountRepository,
      transactionRepository
    )

    await service.createClient({
      nome: 'Cliente Zero',
      email: 'zero@banif.com',
      cpf: '44444444444',
      password: 'password123',
      cidade: 'Curitiba',
      estado: 'PR',
      rua: 'Rua B',
      numero: '11',
      saldoInicial: 0,
    })

    expect(transactionRepository.create).not.toHaveBeenCalled()
    expect(transactionMock.commit).toHaveBeenCalled()
  })
})
