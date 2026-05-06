import type { HttpContext } from '@adonisjs/core/http'
import { pixValidator } from '#validators/pix'
import TransactionService from '#services/transaction_service'

export default class TransactionsController {
  private readonly transactionService = new TransactionService()

  async pix({ auth, request, response, serialize }: HttpContext) {
    const { numeroContaDestino, valor } = await request.validateUsing(pixValidator)

    const result = await this.transactionService.sendPix({
      userId: auth.getUserOrFail().id,
      numeroContaDestino,
      valor,
    })

    if (!result.ok) {
      if (result.reason === 'SOURCE_ACCOUNT_NOT_FOUND') {
        return response.notFound({
          message: 'Conta de origem nao encontrada para este usuario',
        })
      }

      if (result.reason === 'DESTINATION_ACCOUNT_NOT_FOUND') {
        return response.notFound({
          message: 'Conta de destino nao encontrada',
        })
      }

      if (result.reason === 'SAME_ACCOUNT_TRANSFER') {
        return response.badRequest({
          message: 'Nao e permitido enviar Pix para a mesma conta',
        })
      }

      return response.badRequest({
        message: 'Saldo insuficiente para realizar o Pix',
      })
    }

    return serialize({
      message: 'Pix realizado com sucesso',
      sourceAccount: {
        id: result.sourceAccount!.id,
        numeroConta: result.sourceAccount!.numeroConta,
        saldo: result.sourceAccount!.saldo,
      },
      destinationAccount: {
        id: result.destinationAccount!.id,
        numeroConta: result.destinationAccount!.numeroConta,
        saldo: result.destinationAccount!.saldo,
      },
    })
  }
}
