import Address from '#models/address'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'

export type CreateAddressPayload = {
  userId: number
  cidade: string
  estado: string
  rua: string
  numero: string
}

export default class AddressRepository {
  async create(payload: CreateAddressPayload, trx?: TransactionClientContract) {
    return Address.create(
      {
        userId: payload.userId,
        cidade: payload.cidade,
        estado: payload.estado,
        rua: payload.rua,
        numero: payload.numero,
      },
      { client: trx }
    )
  }
}
