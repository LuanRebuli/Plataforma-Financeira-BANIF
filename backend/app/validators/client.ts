import vine from '@vinejs/vine'

export const createClientValidator = vine.create({
  nome: vine.string().trim().minLength(3).maxLength(120),
  email: vine.string().trim().email().maxLength(254).unique({ table: 'users', column: 'email' }),
  cpf: vine.string().trim().minLength(11).maxLength(11).unique({ table: 'users', column: 'cpf' }),
  password: vine.string().minLength(8).maxLength(32),
  cidade: vine.string().trim().minLength(2).maxLength(120),
  estado: vine.string().trim().minLength(2).maxLength(2),
  rua: vine.string().trim().minLength(2).maxLength(160),
  numero: vine.string().trim().minLength(1).maxLength(20),
  saldoInicial: vine.number().min(0),
})
