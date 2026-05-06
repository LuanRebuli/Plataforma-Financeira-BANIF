/*
|--------------------------------------------------------------------------
| Arquivo de validacao
|--------------------------------------------------------------------------
|
| O arquivo de validacao e usado para configurar transformacoes globais
| do VineJS. A transformacao abaixo converte todas as saidas de data do
| VineJS de objetos Date do JavaScript para instancias Luxon DateTime,
| para que as datas validadas estejam prontas para uso com modelos Lucid
| e outras partes da aplicacao que esperam Luxon DateTime.
|
*/

import { DateTime } from 'luxon'
import { VineDate } from '@vinejs/vine'

declare module '@vinejs/vine/types' {
  interface VineGlobalTransforms {
    date: DateTime
  }
}

VineDate.transform((value) => DateTime.fromJSDate(value))
