import { defineConfig, drivers } from '@adonisjs/core/hash'

/**
 * Configuracao de hash.
 *
 * Este projeto base usa o scrypt do Node.js internamente.
 * Referencia do Node.js: https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback
 */
const hashConfig = defineConfig({
  /**
   * Algoritmo de hash padrao usado pela aplicacao.
   */
  default: 'scrypt',

  list: {
    /**
     * O scrypt exige bastante memoria, o que torna ataques de forca bruta mais caros.
     */
    scrypt: drivers.scrypt({
      /**
       * Fator de custo (alias no Node: N / cost).
       * Valores maiores aumentam a seguranca e o uso de CPU+memoria.
       *
       * Diretriz de ajuste:
       * - Comece com 16384.
       * - Aumente gradualmente (por exemplo 32768) e meca a latencia de login/cadastro.
       * - Mantenha valores praticos para a sua maquina de producao mais lenta.
       *
       * Restricao do Node: o valor precisa ser uma potencia de dois maior que 1.
       */
      cost: 16384,

      /**
       * Tamanho de bloco (alias no Node: r / blockSize).
       * Aumenta memoria e CPU de forma linear.
       *
       * Diretriz de ajuste:
       * - Mantenha 8, a menos que voce tenha um motivo medido para alterar.
       * - Aumente apenas com dados de benchmark, porque o uso de memoria cresce rapido.
       */
      blockSize: 8,

      /**
       * Paralelizacao (alias no Node: p / parallelization).
       * Controla quantos calculos independentes sao executados.
       *
       * Diretriz de ajuste:
       * - Mantenha 1 para a maioria das aplicacoes.
       * - Aumente apenas apos testes de carga, se sua infraestrutura se beneficiar disso.
       */
      parallelization: 1,

      /**
       * Limite maximo de memoria em bytes (alias no Node: maxmem / maxMemory).
       * O processo de hash gera erro se o uso estimado de memoria ultrapassar esse limite.
       * O Node documenta essa verificacao aproximadamente como: 128 * N * r > maxmem.
       *
       * Diretriz de ajuste:
       * - Mantenha isso alinhado com suas escolhas de cost/blockSize.
       * - Aumente com cuidado em ambientes com memoria limitada.
       */
      maxMemory: 33554432,
    }),
  },
})

export default hashConfig

/**
 * Inferindo tipos para a lista de algoritmos de hash configurados
 * na sua aplicacao.
 */
declare module '@adonisjs/core/types' {
  export interface HashersList extends InferHashers<typeof hashConfig> {}
}
