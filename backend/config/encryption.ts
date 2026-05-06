import env from '#start/env'
import { defineConfig, drivers } from '@adonisjs/core/encryption'

const encryptionConfig = defineConfig({
  /**
   * Driver de criptografia padrao usado pela aplicacao.
   */
  default: 'gcm',

  list: {
    gcm: drivers.aes256gcm({
      /**
       * Chaves usadas para criptografia/descriptografia.
       * A primeira chave criptografa e todas as chaves sao tentadas na descriptografia.
       */
      keys: [env.get('APP_KEY')],

      /**
       * Identificador estavel para este driver.
       */
      id: 'gcm',
    }),
  },
})

export default encryptionConfig

/**
 * Inferindo tipos para a lista de criptografadores configurados
 * na sua aplicacao.
 */
declare module '@adonisjs/core/types' {
  export interface EncryptorsList extends InferEncryptors<typeof encryptionConfig> {}
}
