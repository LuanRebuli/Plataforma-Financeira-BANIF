import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'
import UserTransformer from '#transformers/user_transformer'
import AuthService from '#services/auth_service'

export default class NewAccountController {
  private readonly authService = new AuthService()

  async store({ request, serialize }: HttpContext) {
    const { nome, email, cpf, password } = await request.validateUsing(signupValidator)

    const { user, token } = await this.authService.signup({ nome, email, cpf, password })

    return serialize({
      user: UserTransformer.transform(user),
      token,
    })
  }
}
