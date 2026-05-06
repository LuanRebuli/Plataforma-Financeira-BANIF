import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Address from '#models/address'
import CheckingAccount from '#models/checking_account'
import Transaction from '#models/transaction'
import hash from '@adonisjs/core/services/hash'

export default class extends BaseSeeder {
  async run() {
    const gerente = await User.updateOrCreate(
      { email: 'gerente@banif.com' },
      {
        nome: 'Admin Gerente',
        email: 'gerente@banif.com',
        cpf: '00000000000',
        password: await hash.make('password123'),
        role: 'gerente',
      }
    )

    await Address.updateOrCreate(
      { userId: gerente.id },
      {
        userId: gerente.id,
        cidade: 'Paranagua',
        estado: 'PR',
        rua: 'Rua das Flores',
        numero: '100',
      }
    )

    const gerenteAccount = await CheckingAccount.updateOrCreate(
      { userId: gerente.id },
      {
        userId: gerente.id,
        numeroConta: 'BANIF-00001',
        numeroAgencia: '0001',
        saldo: 10000,
      }
    )

    await Transaction.firstOrCreate(
      {
        accountId: gerenteAccount.id,
        tipo: 'deposito',
        descricao: 'Deposito inicial da conta',
      },
      {
        accountId: gerenteAccount.id,
        tipo: 'deposito',
        valor: 10000,
        descricao: 'Deposito inicial da conta',
      }
    )

    const joao = await User.updateOrCreate(
      { email: 'joao@banif.com' },
      {
        nome: 'Joao Silva',
        email: 'joao@banif.com',
        cpf: '11111111111',
        password: await hash.make('password123'),
        role: 'cliente',
      }
    )

    await Address.updateOrCreate(
      { userId: joao.id },
      {
        userId: joao.id,
        cidade: 'Paranagua',
        estado: 'PR',
        rua: 'Av. Brasil',
        numero: '200',
      }
    )

    const joaoAccount = await CheckingAccount.updateOrCreate(
      { userId: joao.id },
      {
        userId: joao.id,
        numeroConta: 'BANIF-00002',
        numeroAgencia: '0001',
        saldo: 5000,
      }
    )

    await Transaction.firstOrCreate(
      {
        accountId: joaoAccount.id,
        tipo: 'deposito',
        descricao: 'Deposito inicial da conta',
      },
      {
        accountId: joaoAccount.id,
        tipo: 'deposito',
        valor: 6000,
        descricao: 'Deposito inicial da conta',
      }
    )

    await Transaction.firstOrCreate(
      {
        accountId: joaoAccount.id,
        tipo: 'saque',
        descricao: 'Saque em caixa',
      },
      {
        accountId: joaoAccount.id,
        tipo: 'saque',
        valor: 1000,
        descricao: 'Saque em caixa',
      }
    )

    const maria = await User.updateOrCreate(
      { email: 'maria@banif.com' },
      {
        nome: 'Maria Souza',
        email: 'maria@banif.com',
        cpf: '22222222222',
        password: await hash.make('password123'),
        role: 'cliente',
      }
    )

    await Address.updateOrCreate(
      { userId: maria.id },
      {
        userId: maria.id,
        cidade: 'Curitiba',
        estado: 'PR',
        rua: 'Rua XV',
        numero: '300',
      }
    )

    const mariaAccount = await CheckingAccount.updateOrCreate(
      { userId: maria.id },
      {
        userId: maria.id,
        numeroConta: 'BANIF-00003',
        numeroAgencia: '0001',
        saldo: 5000,
      }
    )

    await Transaction.firstOrCreate(
      {
        accountId: mariaAccount.id,
        tipo: 'deposito',
        descricao: 'Deposito inicial da conta',
      },
      {
        accountId: mariaAccount.id,
        tipo: 'deposito',
        valor: 5000,
        descricao: 'Deposito inicial da conta',
      }
    )
  }
}
