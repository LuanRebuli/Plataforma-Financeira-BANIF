import vine from '@vinejs/vine'

export const pixValidator = vine.create({
  numeroContaDestino: vine.string().trim().minLength(5).maxLength(30),
  valor: vine.number().positive(),
})
