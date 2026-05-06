import UserRepository from '#repositories/user_repository'
import AddressRepository from '#repositories/address_repository'
import CheckingAccountRepository from '#repositories/checking_account_repository'
import TransactionRepository from '#repositories/transaction_repository'
import db from '@adonisjs/lucid/services/db'

export default class ClientService {
  constructor(
    private readonly userRepository: UserRepository = new UserRepository(),
    private readonly addressRepository: AddressRepository = new AddressRepository(),
    private readonly checkingAccountRepository: CheckingAccountRepository = new CheckingAccountRepository(),
    private readonly transactionRepository: TransactionRepository = new TransactionRepository()
  ) {}

  async listClients() {
    return this.userRepository.listClients()
  }

  async createClient(payload: ClientService.CreateClientInput) {
    const trx = await db.transaction()

    try {
      const user = await this.userRepository.createClient(
        {
          nome: payload.nome,
          email: payload.email,
          cpf: payload.cpf,
          password: payload.password,
          role: 'cliente',
        },
        trx
      )

      const address = await this.addressRepository.create(
        {
          userId: user.id,
          cidade: payload.cidade,
          estado: payload.estado,
          rua: payload.rua,
          numero: payload.numero,
        },
        trx
      )

      const nextAccountNumber = `BANIF-${String(user.id).padStart(5, '0')}`
      const account = await this.checkingAccountRepository.create(
        {
          userId: user.id,
          numeroConta: nextAccountNumber,
          numeroAgencia: '0001',
          saldo: payload.saldoInicial,
        },
        trx
      )

      if (payload.saldoInicial > 0) {
        await this.transactionRepository.create(
          {
            accountId: account.id,
            tipo: 'deposito',
            valor: payload.saldoInicial,
            descricao: 'Deposito inicial da conta',
          },
          trx
        )
      }

      await trx.commit()

      return {
        user,
        address,
        account,
      }
    } catch (error) {
      await trx.rollback()
      throw error
    }
  }
}

export namespace ClientService {
  export type CreateClientInput = {
    nome: string
    email: string
    cpf: string
    password: string
    cidade: string
    estado: string
    rua: string
    numero: string
    saldoInicial: number
  }
}
