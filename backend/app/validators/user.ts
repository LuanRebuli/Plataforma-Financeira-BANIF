import vine from '@vinejs/vine'

/**
 * Regras compartilhadas para email e senha.
 */
const email = () => vine.string().email().maxLength(254)
const cpf = () => vine.string().trim().minLength(11).maxLength(11)
const password = () => vine.string().minLength(8).maxLength(32)

/**
 * Validador usado durante o auto cadastro
 */
export const signupValidator = vine.create({
  nome: vine.string().trim().minLength(3).maxLength(120),
  email: email().unique({ table: 'users', column: 'email' }),
  cpf: cpf().unique({ table: 'users', column: 'cpf' }),
  password: password(),
  passwordConfirmation: password().sameAs('password'),
})

/**
 * Validador usado para validar as credenciais do usuario
 * durante o login
 */
export const loginValidator = vine.create({
  email: email(),
  password: vine.string(),
})
