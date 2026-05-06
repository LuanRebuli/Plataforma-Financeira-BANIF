/*
|--------------------------------------------------------------------------
| Servico de variaveis de ambiente
|--------------------------------------------------------------------------
|
| O metodo `Env.create` cria uma instancia do servico Env. O servico
| valida as variaveis de ambiente e tambem converte os valores
| para tipos de dados do JavaScript.
|
*/

import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  // Node
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.string(),

  // Aplicacao
  APP_KEY: Env.schema.secret(),
  APP_URL: Env.schema.string({ format: 'url', tld: false }),

  // Sessao
  SESSION_DRIVER: Env.schema.enum(['cookie', 'memory', 'database'] as const),
})
