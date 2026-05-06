/*
|--------------------------------------------------------------------------
| Ponto de entrada do Ace
|--------------------------------------------------------------------------
|
| O arquivo "console.ts" e o ponto de entrada para inicializar o
| framework de linha de comando do AdonisJS e executar comandos.
|
| Os comandos nao inicializam a aplicacao, a menos que o comando atual
| tenha a flag "options.startApp" definida como true.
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
  .ace()
  .handle(process.argv.splice(2))
  .catch((error) => {
    process.exitCode = 1
    prettyPrintError(error)
  })
