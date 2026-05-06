/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  auth: {
    newAccount: {
      store: typeof routes['auth.new_account.store']
    }
    accessTokens: {
      store: typeof routes['auth.access_tokens.store']
    }
  }
  profile: {
    profile: {
      show: typeof routes['profile.profile.show']
    }
    accessTokens: {
      destroy: typeof routes['profile.access_tokens.destroy']
    }
  }
  clients: {
    index: typeof routes['clients.index']
    store: typeof routes['clients.store']
    statement: typeof routes['clients.statement']
  }
  accounts: {
    balance: typeof routes['accounts.balance']
    statement: typeof routes['accounts.statement']
  }
  transactions: {
    pix: typeof routes['transactions.pix']
  }
  investments: {
    index: typeof routes['investments.index']
    store: typeof routes['investments.store']
    destroy: typeof routes['investments.destroy']
  }
}
