/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'auth.new_account.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/signup',
    tokens: [{"old":"/api/v1/auth/signup","type":0,"val":"api","end":""},{"old":"/api/v1/auth/signup","type":0,"val":"v1","end":""},{"old":"/api/v1/auth/signup","type":0,"val":"auth","end":""},{"old":"/api/v1/auth/signup","type":0,"val":"signup","end":""}],
    types: placeholder as Registry['auth.new_account.store']['types'],
  },
  'auth.access_tokens.store': {
    methods: ["POST"],
    pattern: '/api/v1/auth/login',
    tokens: [{"old":"/api/v1/auth/login","type":0,"val":"api","end":""},{"old":"/api/v1/auth/login","type":0,"val":"v1","end":""},{"old":"/api/v1/auth/login","type":0,"val":"auth","end":""},{"old":"/api/v1/auth/login","type":0,"val":"login","end":""}],
    types: placeholder as Registry['auth.access_tokens.store']['types'],
  },
  'profile.profile.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/profile',
    tokens: [{"old":"/api/v1/account/profile","type":0,"val":"api","end":""},{"old":"/api/v1/account/profile","type":0,"val":"v1","end":""},{"old":"/api/v1/account/profile","type":0,"val":"account","end":""},{"old":"/api/v1/account/profile","type":0,"val":"profile","end":""}],
    types: placeholder as Registry['profile.profile.show']['types'],
  },
  'profile.access_tokens.destroy': {
    methods: ["POST"],
    pattern: '/api/v1/account/logout',
    tokens: [{"old":"/api/v1/account/logout","type":0,"val":"api","end":""},{"old":"/api/v1/account/logout","type":0,"val":"v1","end":""},{"old":"/api/v1/account/logout","type":0,"val":"account","end":""},{"old":"/api/v1/account/logout","type":0,"val":"logout","end":""}],
    types: placeholder as Registry['profile.access_tokens.destroy']['types'],
  },
  'clients.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/clients',
    tokens: [{"old":"/api/v1/clients","type":0,"val":"api","end":""},{"old":"/api/v1/clients","type":0,"val":"v1","end":""},{"old":"/api/v1/clients","type":0,"val":"clients","end":""}],
    types: placeholder as Registry['clients.index']['types'],
  },
  'clients.store': {
    methods: ["POST"],
    pattern: '/api/v1/clients',
    tokens: [{"old":"/api/v1/clients","type":0,"val":"api","end":""},{"old":"/api/v1/clients","type":0,"val":"v1","end":""},{"old":"/api/v1/clients","type":0,"val":"clients","end":""}],
    types: placeholder as Registry['clients.store']['types'],
  },
  'clients.statement': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/clients/:id/statement',
    tokens: [{"old":"/api/v1/clients/:id/statement","type":0,"val":"api","end":""},{"old":"/api/v1/clients/:id/statement","type":0,"val":"v1","end":""},{"old":"/api/v1/clients/:id/statement","type":0,"val":"clients","end":""},{"old":"/api/v1/clients/:id/statement","type":1,"val":"id","end":""},{"old":"/api/v1/clients/:id/statement","type":0,"val":"statement","end":""}],
    types: placeholder as Registry['clients.statement']['types'],
  },
  'accounts.balance': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/accounts/balance',
    tokens: [{"old":"/api/v1/accounts/balance","type":0,"val":"api","end":""},{"old":"/api/v1/accounts/balance","type":0,"val":"v1","end":""},{"old":"/api/v1/accounts/balance","type":0,"val":"accounts","end":""},{"old":"/api/v1/accounts/balance","type":0,"val":"balance","end":""}],
    types: placeholder as Registry['accounts.balance']['types'],
  },
  'accounts.statement': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/accounts/statement',
    tokens: [{"old":"/api/v1/accounts/statement","type":0,"val":"api","end":""},{"old":"/api/v1/accounts/statement","type":0,"val":"v1","end":""},{"old":"/api/v1/accounts/statement","type":0,"val":"accounts","end":""},{"old":"/api/v1/accounts/statement","type":0,"val":"statement","end":""}],
    types: placeholder as Registry['accounts.statement']['types'],
  },
  'transactions.pix': {
    methods: ["POST"],
    pattern: '/api/v1/transactions/pix',
    tokens: [{"old":"/api/v1/transactions/pix","type":0,"val":"api","end":""},{"old":"/api/v1/transactions/pix","type":0,"val":"v1","end":""},{"old":"/api/v1/transactions/pix","type":0,"val":"transactions","end":""},{"old":"/api/v1/transactions/pix","type":0,"val":"pix","end":""}],
    types: placeholder as Registry['transactions.pix']['types'],
  },
  'investments.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/investments',
    tokens: [{"old":"/api/v1/investments","type":0,"val":"api","end":""},{"old":"/api/v1/investments","type":0,"val":"v1","end":""},{"old":"/api/v1/investments","type":0,"val":"investments","end":""}],
    types: placeholder as Registry['investments.index']['types'],
  },
  'investments.store': {
    methods: ["POST"],
    pattern: '/api/v1/investments',
    tokens: [{"old":"/api/v1/investments","type":0,"val":"api","end":""},{"old":"/api/v1/investments","type":0,"val":"v1","end":""},{"old":"/api/v1/investments","type":0,"val":"investments","end":""}],
    types: placeholder as Registry['investments.store']['types'],
  },
  'investments.destroy': {
    methods: ["DELETE"],
    pattern: '/api/v1/investments/:id',
    tokens: [{"old":"/api/v1/investments/:id","type":0,"val":"api","end":""},{"old":"/api/v1/investments/:id","type":0,"val":"v1","end":""},{"old":"/api/v1/investments/:id","type":0,"val":"investments","end":""},{"old":"/api/v1/investments/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['investments.destroy']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
