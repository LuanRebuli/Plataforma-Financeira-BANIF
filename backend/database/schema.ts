/**
 * Este arquivo e gerado automaticamente
 * NAO EDITE manualmente
 * Execute o comando "node ace migration:run" para gerar este arquivo novamente
 */

import { BaseModel, column } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'

export class AddressSchema extends BaseModel {
  static $columns = ['cidade', 'createdAt', 'estado', 'id', 'numero', 'rua', 'updatedAt', 'userId'] as const
  $columns = AddressSchema.$columns
  @column()
  declare cidade: string
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime
  @column()
  declare estado: string
  @column({ isPrimary: true })
  declare id: number
  @column()
  declare numero: string
  @column()
  declare rua: string
  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
  @column()
  declare userId: number | null
}

export class AuthAccessTokenSchema extends BaseModel {
  static $columns = ['abilities', 'createdAt', 'expiresAt', 'hash', 'id', 'lastUsedAt', 'name', 'tokenableId', 'type', 'updatedAt'] as const
  $columns = AuthAccessTokenSchema.$columns
  @column()
  declare abilities: string
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime | null
  @column.dateTime()
  declare expiresAt: DateTime | null
  @column()
  declare hash: string
  @column({ isPrimary: true })
  declare id: number
  @column.dateTime()
  declare lastUsedAt: DateTime | null
  @column()
  declare name: string | null
  @column()
  declare tokenableId: number
  @column()
  declare type: string
  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}

export class CheckingAccountSchema extends BaseModel {
  static $columns = ['createdAt', 'id', 'numeroAgencia', 'numeroConta', 'saldo', 'updatedAt', 'userId'] as const
  $columns = CheckingAccountSchema.$columns
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime
  @column({ isPrimary: true })
  declare id: number
  @column()
  declare numeroAgencia: string
  @column()
  declare numeroConta: string
  @column()
  declare saldo: number | null
  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
  @column()
  declare userId: number | null
}

export class InvestmentSchema extends BaseModel {
  static $columns = ['accountId', 'createdAt', 'id', 'resgatadoAt', 'status', 'tipo', 'updatedAt', 'valor'] as const
  $columns = InvestmentSchema.$columns
  @column()
  declare accountId: number | null
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime
  @column({ isPrimary: true })
  declare id: number
  @column.dateTime()
  declare resgatadoAt: DateTime | null
  @column()
  declare status: string | null
  @column()
  declare tipo: string
  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
  @column()
  declare valor: number
}

export class TransactionSchema extends BaseModel {
  static $columns = ['accountId', 'createdAt', 'descricao', 'id', 'tipo', 'updatedAt', 'valor'] as const
  $columns = TransactionSchema.$columns
  @column()
  declare accountId: number | null
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime
  @column()
  declare descricao: string
  @column({ isPrimary: true })
  declare id: number
  @column()
  declare tipo: string
  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
  @column()
  declare valor: number
}

export class UserSchema extends BaseModel {
  static $columns = ['cpf', 'createdAt', 'email', 'id', 'nome', 'password', 'role', 'updatedAt'] as const
  $columns = UserSchema.$columns
  @column()
  declare cpf: string
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime
  @column()
  declare email: string
  @column({ isPrimary: true })
  declare id: number
  @column()
  declare nome: string
  @column({ serializeAs: null })
  declare password: string
  @column()
  declare role: string
  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null
}
