import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/lucid'

const dbConfig = defineConfig({
  /**
   * Conexao padrao usada por todas as consultas.
   */
  connection: 'sqlite',

  connections: {
    /**
     * Conexao SQLite (padrao).
     */
    sqlite: {
      client: 'better-sqlite3',

      connection: {
        filename: app.tmpPath('db.sqlite3'),
      },

      /**
       * Exigido pelo Knex para os padroes do SQLite.
       */
      useNullAsDefault: true,

      migrations: {
        /**
         * Ordena os arquivos de migration naturalmente pelo nome.
         */
        naturalSort: true,

        /**
         * Caminhos que contem os arquivos de migration.
         */
        paths: ['database/migrations'],
      },

      schemaGeneration: {
        /**
         * Ativa a geracao de schema a partir dos modelos Lucid.
         */
        enabled: true,

        /**
         * Caminhos personalizados para arquivos de regras de schema.
         */
        rulesPaths: ['./database/schema_rules.js'],
      },
    },

    /**
     * Conexao PostgreSQL.
     * Instale o pacote para trocar: npm install pg
     */
    // pg: {
    //   client: 'pg',
    //   connection: {
    //     host: env.get('DB_HOST'),
    //     port: env.get('DB_PORT'),
    //     user: env.get('DB_USER'),
    //     password: env.get('DB_PASSWORD'),
    //     database: env.get('DB_DATABASE'),
    //   },
    //   migrations: {
    //     naturalSort: true,
    //     paths: ['database/migrations'],
    //   },
    //   debug: app.inDev,
    // },

    /**
     * Conexao MySQL / MariaDB.
     * Instale o pacote para trocar: npm install mysql2
     */
    // mysql: {
    //   client: 'mysql2',
    //   connection: {
    //     host: env.get('DB_HOST'),
    //     port: env.get('DB_PORT'),
    //     user: env.get('DB_USER'),
    //     password: env.get('DB_PASSWORD'),
    //     database: env.get('DB_DATABASE'),
    //   },
    //   migrations: {
    //     naturalSort: true,
    //     paths: ['database/migrations'],
    //   },
    //   debug: app.inDev,
    // },

    /**
     * Conexao Microsoft SQL Server.
     * Instale o pacote para trocar: npm install tedious
     */
    // mssql: {
    //   client: 'mssql',
    //   connection: {
    //     server: env.get('DB_HOST'),
    //     port: env.get('DB_PORT'),
    //     user: env.get('DB_USER'),
    //     password: env.get('DB_PASSWORD'),
    //     database: env.get('DB_DATABASE'),
    //   },
    //   migrations: {
    //     naturalSort: true,
    //     paths: ['database/migrations'],
    //   },
    //   debug: app.inDev,
    // },

    /**
     * Conexao libSQL (Turso).
     * Instale o pacote para trocar: npm install @libsql/client
     */
    // libsql: {
    //   client: 'libsql',
    //   connection: {
    //     url: env.get('LIBSQL_URL'),
    //     authToken: env.get('LIBSQL_AUTH_TOKEN'),
    //   },
    //   useNullAsDefault: true,
    //   migrations: {
    //     naturalSort: true,
    //     paths: ['database/migrations'],
    //   },
    //   debug: app.inDev,
    // },
  },
})

export default dbConfig
