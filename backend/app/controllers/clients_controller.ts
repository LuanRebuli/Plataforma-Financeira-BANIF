import type { HttpContext } from '@adonisjs/core/http'
import ClientService from '#services/client_service'
import AccountService from '#services/account_service'
import { createClientValidator } from '#validators/client'

export default class ClientsController {
  private readonly clientService = new ClientService()
  private readonly accountService = new AccountService()

  async index({ serialize }: HttpContext) {
    const clients = await this.clientService.listClients()

    return serialize(
      clients.map((client) => ({
        id: client.id,
        nome: client.nome,
        email: client.email,
        cpf: client.cpf,
        role: client.role,
        createdAt: client.createdAt,
        address: client.address
          ? {
              id: client.address.id,
              cidade: client.address.cidade,
              estado: client.address.estado,
              rua: client.address.rua,
              numero: client.address.numero,
            }
          : null,
        checkingAccount: client.checkingAccount
          ? {
              id: client.checkingAccount.id,
              numeroConta: client.checkingAccount.numeroConta,
              numeroAgencia: client.checkingAccount.numeroAgencia,
              saldo: client.checkingAccount.saldo,
            }
          : null,
      }))
    )
  }

  async store({ request, response, serialize }: HttpContext) {
    const payload = await request.validateUsing(createClientValidator)
    const result = await this.clientService.createClient(payload)

    return response.created(
      serialize({
        id: result.user.id,
        nome: result.user.nome,
        email: result.user.email,
        cpf: result.user.cpf,
        role: result.user.role,
        address: {
          id: result.address.id,
          cidade: result.address.cidade,
          estado: result.address.estado,
          rua: result.address.rua,
          numero: result.address.numero,
        },
        checkingAccount: {
          id: result.account.id,
          numeroConta: result.account.numeroConta,
          numeroAgencia: result.account.numeroAgencia,
          saldo: result.account.saldo,
        },
      })
    )
  }

  async statement({ params, response, serialize }: HttpContext) {
    const userId = Number(params.id)
    const statement = await this.accountService.getStatementByUserId(userId)

    if (!statement) {
      return response.notFound({
        message: 'Cliente nao encontrado ou sem conta cadastrada',
      })
    }

    return serialize(
      statement.transactions.map((transaction) => ({
        id: transaction.id,
        tipo: transaction.tipo,
        valor: transaction.valor,
        descricao: transaction.descricao,
        createdAt: transaction.createdAt,
      }))
    )
  }
}
