import type { HttpContext } from '@adonisjs/core/http'
import InvestmentService from '#services/investment_service'
import { createInvestmentValidator } from '#validators/investment'

export default class InvestmentsController {
  private readonly investmentService = new InvestmentService()

  async index({ auth, response, serialize }: HttpContext) {
    const result = await this.investmentService.listByUserId(auth.getUserOrFail().id)

    if (!result) {
      return response.notFound({
        message: 'Conta nao encontrada para este usuario',
      })
    }

    return serialize(
      result.investments.map((investment) => ({
        id: investment.id,
        tipo: investment.tipo,
        valor: investment.valor,
        status: investment.status,
        createdAt: investment.createdAt,
        updatedAt: investment.updatedAt,
        resgatadoAt: investment.resgatadoAt,
      }))
    )
  }

  async store({ auth, request, response, serialize }: HttpContext) {
    const payload = await request.validateUsing(createInvestmentValidator)

    const result = await this.investmentService.createInvestment(auth.getUserOrFail(), payload)

    if (!result.ok) {
      if (result.reason === 'TARGET_ACCOUNT_REQUIRED') {
        return response.badRequest({
          message: 'Gerente precisa informar a conta alvo para a aplicacao',
        })
      }

      if (result.reason === 'CLIENT_INVALID_TYPE') {
        return response.badRequest({
          message: 'Cliente so pode aplicar em poupanca',
        })
      }

      if (result.reason === 'MANAGER_INVALID_TYPE') {
        return response.badRequest({
          message: 'Gerente so pode aplicar em titulos ou acoes',
        })
      }

      if (result.reason === 'ACCOUNT_NOT_FOUND') {
        return response.notFound({
          message: 'Conta alvo nao encontrada',
        })
      }

      return response.badRequest({
        message: 'Saldo insuficiente para realizar a aplicacao',
      })
    }

    return response.created(
      serialize({
        message: 'Aplicacao realizada com sucesso',
        investment: {
          id: result.investment!.id,
          tipo: result.investment!.tipo,
          valor: result.investment!.valor,
          status: result.investment!.status,
          createdAt: result.investment!.createdAt,
        },
        account: {
          id: result.account!.id,
          numeroConta: result.account!.numeroConta,
          saldo: result.account!.saldo,
        },
      })
    )
  }

  async destroy({ auth, params, response, serialize }: HttpContext) {
    const investmentId = Number(params.id)
    const result = await this.investmentService.redeemInvestment(auth.getUserOrFail(), investmentId)

    if (!result.ok) {
      if (result.reason === 'ACCOUNT_NOT_FOUND') {
        return response.notFound({
          message: 'Conta nao encontrada para este usuario',
        })
      }

      if (result.reason === 'INVESTMENT_NOT_FOUND') {
        return response.notFound({
          message: 'Investimento nao encontrado',
        })
      }

      if (result.reason === 'FORBIDDEN') {
        return response.forbidden({
          message: 'Voce nao pode resgatar este investimento',
        })
      }

      return response.badRequest({
        message: 'Este investimento ja foi resgatado',
      })
    }

    return serialize({
      message: 'Investimento resgatado com sucesso',
      investment: {
        id: result.investment!.id,
        tipo: result.investment!.tipo,
        valor: result.investment!.valor,
        status: result.investment!.status,
        resgatadoAt: result.investment!.resgatadoAt,
      },
      account: {
        id: result.account!.id,
        numeroConta: result.account!.numeroConta,
        saldo: result.account!.saldo,
      },
    })
  }
}
