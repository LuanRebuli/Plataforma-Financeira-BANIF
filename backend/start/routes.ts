/*
|--------------------------------------------------------------------------
| Arquivo de rotas
|--------------------------------------------------------------------------
|
| O arquivo de rotas e usado para definir as rotas HTTP.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
import { controllers } from '#generated/controllers'

const ClientsController = () => import('#controllers/clients_controller')
const AccountsController = () => import('#controllers/accounts_controller')
const TransactionsController = () => import('#controllers/transactions_controller')
const InvestmentsController = () => import('#controllers/investments_controller')

router.get('/', () => {
  return { hello: 'world' }
})

router
  .group(() => {
    router
      .group(() => {
        router.post('signup', [controllers.NewAccount, 'store'])
        router.post('login', [controllers.AccessTokens, 'store'])
      })
      .prefix('auth')
      .as('auth')

    router
      .group(() => {
        router.get('profile', [controllers.Profile, 'show'])
        router.post('logout', [controllers.AccessTokens, 'destroy'])
      })
      .prefix('account')
      .as('profile')
      .use(middleware.auth())

    router
      .group(() => {
        router.get('/', [ClientsController, 'index'])
        router.post('/', [ClientsController, 'store'])
        router.get(':id/statement', [ClientsController, 'statement'])
      })
      .prefix('clients')
      .use([middleware.auth(), middleware.role({ roles: ['gerente'] })])

    router
      .group(() => {
        router.get('balance', [AccountsController, 'balance'])
        router.get('statement', [AccountsController, 'statement'])
      })
      .prefix('accounts')
      .use(middleware.auth())

    router
      .group(() => {
        router.post('pix', [TransactionsController, 'pix'])
      })
      .prefix('transactions')
      .use(middleware.auth())

    router
      .group(() => {
        router.get('/', [InvestmentsController, 'index'])
        router.post('/', [InvestmentsController, 'store'])
        router.delete(':id', [InvestmentsController, 'destroy'])
      })
      .prefix('investments')
      .use(middleware.auth())
  })
  .prefix('/api/v1')
