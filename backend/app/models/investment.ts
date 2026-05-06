import { InvestmentSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import CheckingAccount from '#models/checking_account'

export default class Investment extends InvestmentSchema {
  @belongsTo(() => CheckingAccount, {
    foreignKey: 'accountId',
  })
  declare account: BelongsTo<typeof CheckingAccount>
}
