import { HttpContext } from '@adonisjs/core/http'
import { BaseSerializer } from '@adonisjs/core/transformers'
import { type SimplePaginatorMetaKeys } from '@adonisjs/lucid/types/querybuilder'

/**
 * Serializador customizado para respostas da API que garante uma estrutura
 * JSON consistente em todos os endpoints. Ele encapsula os dados da resposta
 * na propriedade 'data' e trata os metadados de paginacao dos resultados do Lucid ORM.
 */
class ApiSerializer extends BaseSerializer<{
  Wrap: 'data'
  PaginationMetaData: SimplePaginatorMetaKeys
}> {
  /**
   * Encapsula todos os dados serializados sob esta chave no objeto de resposta.
   * Exemplo: { data: [...] } em vez de retornar arrays/objetos brutos.
   */
  wrap: 'data' = 'data'

  /**
   * Valida e define a estrutura de metadados de paginacao para respostas paginadas.
   * Isso garante que as informacoes de paginacao vindas das consultas do Lucid sejam formatadas corretamente.
   *
   * @throws Error se os metadados nao corresponderem a estrutura de paginacao do Lucid
   */
  definePaginationMetaData(metaData: unknown): SimplePaginatorMetaKeys {
    if (!this.isLucidPaginatorMetaData(metaData)) {
      throw new Error(
        'Invalid pagination metadata. Expected metadata to contain Lucid pagination keys'
      )
    }
    return metaData
  }
}

/**
 * Instancia unica de ApiSerializer usada em toda a aplicacao
 */
const serializer = new ApiSerializer()
const serialize = Object.assign(
  function (this: HttpContext, ...[data, resolver]: Parameters<ApiSerializer['serialize']>) {
    return serializer.serialize(data, resolver ?? this.containerResolver)
  },
  {
    withoutWrapping(
      this: HttpContext,
      ...[data, resolver]: Parameters<ApiSerializer['serializeWithoutWrapping']>
    ) {
      return serializer.serializeWithoutWrapping(data, resolver ?? this.containerResolver)
    },
  }
) as ApiSerializer['serialize'] & { withoutWrapping: ApiSerializer['serializeWithoutWrapping'] }

/**
 * Adiciona o metodo serialize a todas as instancias de HttpContext.
 * Uso nos controllers: return ctx.serialize(data)
 * Isso garante que todas as respostas da API sigam a mesma estrutura com encapsulamento em data.
 */
HttpContext.instanceProperty('serialize', serialize)

/**
 * Extensao de modulo para adicionar o metodo serialize ao HttpContext.
 * Isso permite que controllers usem ctx.serialize() para respostas consistentes da API.
 */
declare module '@adonisjs/core/http' {
  export interface HttpContext {
    serialize: typeof serialize
  }
}
