import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig, syncDestination, targets } from '@adonisjs/core/logger'

const loggerConfig = defineConfig({
  /**
   * Nome padrao do logger usado por ctx.logger e nas chamadas do logger da aplicacao.
   */
  default: 'app',

  loggers: {
    app: {
      /**
       * Ativa ou desativa este logger.
       */
      enabled: true,

      /**
       * Nome do logger exibido nos registros de log.
       */
      name: env.get('APP_NAME'),

      /**
       * Nivel minimo a ser exibido (trace, debug, info, warn, error, fatal).
       */
      level: env.get('LOG_LEVEL'),

      /**
       * Usa destino sincrono fora de producao para gravacao imediata.
       */
      destination: !app.inProduction ? await syncDestination() : undefined,

      /**
       * Configura onde os logs sao gravados.
       */
      transport: {
        targets: [targets.file({ destination: 1 })],
      },
    },
  },
})

export default loggerConfig

/**
 * Inferindo tipos para a lista de loggers configurados
 * na sua aplicacao.
 */
declare module '@adonisjs/core/types' {
  export interface LoggersList extends InferLoggers<typeof loggerConfig> {}
}
