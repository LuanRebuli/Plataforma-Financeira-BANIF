import vine from '@vinejs/vine'

export const createInvestmentValidator = vine.create({
  tipo: vine.enum(['poupanca', 'titulos', 'acoes'] as const),
  valor: vine.number().positive(),
  accountId: vine.number().positive().optional(),
})
