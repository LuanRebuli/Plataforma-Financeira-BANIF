import type { HttpContext } from '@adonisjs/core/http'
import AccountService from '#services/account_service'

export default class AccountsController {
  private readonly accountService = new AccountService()

  async balance({ auth, response, serialize }: HttpContext) {
    const account = await this.accountService.getBalanceByUserId(auth.getUserOrFail().id)

    if (!account) {
      return response.notFound({
        message: 'Conta nao encontrada para este usuario',
      })
    }

    return serialize({
      id: account.id,
      numeroConta: account.numeroConta,
      numeroAgencia: account.numeroAgencia,
      saldo: account.saldo,
    })
  }

  async statement({ auth, response, serialize }: HttpContext) {
    const statement = await this.accountService.getStatementByUserId(auth.getUserOrFail().id)

    if (!statement) {
      return response.notFound({
        message: 'Conta nao encontrada para este usuario',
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
