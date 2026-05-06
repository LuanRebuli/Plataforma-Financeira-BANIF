import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'investments'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.integer('account_id').unsigned().references('id').inTable('checking_accounts').onDelete('CASCADE')
      table.enum('tipo', ['poupanca', 'titulos', 'acoes']).notNullable()
      table.decimal('valor', 15, 2).notNullable()
      table.enum('status', ['ativo', 'resgatado']).defaultTo('ativo')
      table.timestamp('resgatado_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
