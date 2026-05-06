/*
|--------------------------------------------------------------------------
| Ponto de entrada do servidor HTTP
|--------------------------------------------------------------------------
|
| O arquivo "server.ts" e o ponto de entrada para iniciar o servidor HTTP
| do AdonisJS. Voce pode executar este arquivo diretamente ou usar o
| comando "serve" para executa-lo e monitorar alteracoes nos arquivos.
|
*/

await import('reflect-metadata')
const { Ignitor, prettyPrintError } = await import('@adonisjs/core')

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
  .httpServer()
  .start()
  .catch((error) => {
    process.exitCode = 1
    prettyPrintError(error)
  })
