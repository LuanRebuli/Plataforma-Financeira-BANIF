/*
|--------------------------------------------------------------------------
| Ponto de entrada em JavaScript para executar comandos do ace
|--------------------------------------------------------------------------
|
| NAO MODIFIQUE ESTE ARQUIVO, POIS ELE SERA SOBRESCRITO DURANTE O
| PROCESSO DE BUILD.
|
| Veja docs.adonisjs.com/guides/typescript-build-process#creating-production-build
|
| Como nao podemos executar codigo-fonte TypeScript usando o binario "node",
| precisamos de um ponto de entrada em JavaScript para rodar comandos do ace.
|
| Este arquivo registra o hook "ts-node/esm" no sistema de modulos do Node.js
| e depois importa o arquivo "bin/console.ts".
|
*/

/**
 * Registra o hook para processar arquivos TypeScript usando @poppinss/ts-exec
 */
import '@poppinss/ts-exec'

/**
 * Importa o ponto de entrada do console do ace
 */
await import('./bin/console.js')
