/*
|--------------------------------------------------------------------------
| Ponto de entrada do executor de testes
|--------------------------------------------------------------------------
|
| O arquivo "test.ts" e o ponto de entrada para executar testes usando Japa.
|
| Voce pode executar este arquivo diretamente ou usar o comando
| "test" para executa-lo e monitorar alteracoes nos arquivos.
|
*/

process.env.NODE_ENV = 'test'

import 'reflect-metadata'
import { Ignitor, prettyPrintError } from '@adonisjs/core'
import { configure, processCLIArgs, run } from '@japa/runner'

/**
 * URL da raiz da aplicacao. O AdonisJS precisa dela para resolver
 * caminhos de arquivos e diretorios em comandos de scaffolding.
 */
const APP_ROOT = new URL('../', import.meta.url)

/**
 * O importador e usado para importar arquivos no contexto
 * da aplicacao.
 */
const IMPORTER = (filePath: string) => {
  if (filePath.startsWith('./') || filePath.startsWith('../')) {
    return import(new URL(filePath, APP_ROOT).href)
  }
  return import(filePath)
}

new Ignitor(APP_ROOT, { importer: IMPORTER })
  .tap((app) => {
    app.booting(async () => {
      await import('#start/env')
    })
    app.listen('SIGTERM', () => app.terminate())
    app.listenIf(app.managedByPm2, 'SIGINT', () => app.terminate())
  })
  .testRunner()
  .configure(async (app) => {
    const { runnerHooks, ...config } = await import('../tests/bootstrap.js')

    processCLIArgs(process.argv.splice(2))
    configure({
      ...app.rcFile.tests,
      ...config,
      ...{
        setup: runnerHooks.setup,
        teardown: runnerHooks.teardown.concat([() => app.terminate()]),
      },
    })
  })
  .run(() => run())
  .catch((error) => {
    process.exitCode = 1
    prettyPrintError(error)
  })
