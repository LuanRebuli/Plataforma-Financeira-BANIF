/*
|--------------------------------------------------------------------------
| Arquivo do kernel HTTP
|--------------------------------------------------------------------------
|
| O arquivo do kernel HTTP e usado para registrar os middlewares
| no servidor ou no roteador.
|
*/

import router from '@adonisjs/core/services/router'
import server from '@adonisjs/core/services/server'

/**
 * O tratador de erros e usado para converter uma excecao
 * em uma resposta HTTP.
 */
server.errorHandler(() => import('#exceptions/handler'))

/**
 * A pilha de middlewares do servidor executa middlewares em todas as requisicoes
 * HTTP, mesmo quando nao existe nenhuma rota registrada para
 * a URL da requisicao.
 */
server.use([
  () => import('#middleware/force_json_response_middleware'),
  () => import('#middleware/container_bindings_middleware'),
  () => import('@adonisjs/cors/cors_middleware'),
])

/**
 * A pilha de middlewares do roteador executa middlewares em todas as requisicoes
 * HTTP que possuem uma rota registrada.
 */
router.use([
  () => import('@adonisjs/core/bodyparser_middleware'),
  () => import('@adonisjs/session/session_middleware'),
  () => import('@adonisjs/shield/shield_middleware'),
  () => import('@adonisjs/auth/initialize_auth_middleware'),
  () => import('#middleware/silent_auth_middleware'),
])

/**
 * A colecao de middlewares nomeados deve ser atribuida explicitamente
 * as rotas ou ao grupo de rotas.
 */
export const middleware = router.named({
  auth: () => import('#middleware/auth_middleware'),
  role: () => import('#middleware/role_middleware'),
})
