import { TransactionSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import CheckingAccount from '#models/checking_account'

export default class Transaction extends TransactionSchema {
  @belongsTo(() => CheckingAccount, {
    foreignKey: 'accountId',
  })
  declare account: BelongsTo<typeof CheckingAccount>
}
