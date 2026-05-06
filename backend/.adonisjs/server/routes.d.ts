import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'auth.new_account.store': { paramsTuple?: []; params?: {} }
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'clients.index': { paramsTuple?: []; params?: {} }
    'clients.store': { paramsTuple?: []; params?: {} }
    'clients.statement': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'accounts.balance': { paramsTuple?: []; params?: {} }
    'accounts.statement': { paramsTuple?: []; params?: {} }
    'transactions.pix': { paramsTuple?: []; params?: {} }
    'investments.index': { paramsTuple?: []; params?: {} }
    'investments.store': { paramsTuple?: []; params?: {} }
    'investments.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'clients.index': { paramsTuple?: []; params?: {} }
    'clients.statement': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'accounts.balance': { paramsTuple?: []; params?: {} }
    'accounts.statement': { paramsTuple?: []; params?: {} }
    'investments.index': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'profile.profile.show': { paramsTuple?: []; params?: {} }
    'clients.index': { paramsTuple?: []; params?: {} }
    'clients.statement': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'accounts.balance': { paramsTuple?: []; params?: {} }
    'accounts.statement': { paramsTuple?: []; params?: {} }
    'investments.index': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'auth.new_account.store': { paramsTuple?: []; params?: {} }
    'auth.access_tokens.store': { paramsTuple?: []; params?: {} }
    'profile.access_tokens.destroy': { paramsTuple?: []; params?: {} }
    'clients.store': { paramsTuple?: []; params?: {} }
    'transactions.pix': { paramsTuple?: []; params?: {} }
    'investments.store': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'investments.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}