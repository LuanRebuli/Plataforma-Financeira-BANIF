# Arquitetura do Projeto BANIF

Documento de referencia para a implementacao do sistema BANIF neste repositorio.

Data de alinhamento: 2026-05-05

---

## 1. Visao Geral

O projeto esta organizado como um monorepo simples com dois aplicativos independentes:

- `backend/`: API REST em AdonisJS 6, TypeScript, Lucid ORM e SQLite.
- `frontend/`: aplicacao React com Vite, TypeScript, Axios e React Router.

O frontend consome a API do backend via HTTP JSON. A autenticacao usa access tokens do AdonisJS e todas as rotas protegidas ficam sob o prefixo `/api/v1`.

---

## 2. Estado Atual do Repositorio

Hoje o repositorio esta neste ponto:

- O backend ja possui o scaffold do AdonisJS funcionando.
- Ja existem migrations do dominio BANIF para `users`, `addresses`, `checking_accounts`, `transactions` e `investments`.
- Ja existe autenticacao base com login, logout e profile.
- Ja existe serializacao padronizada via `backend/providers/api_provider.ts`.
- O frontend ainda esta no scaffold inicial do Vite e ainda nao implementa o produto BANIF.

Conclusao pratica: a base tecnica existe, mas o dominio bancario ainda precisa ser implementado sobre o scaffold atual.

---

## 3. Principios Arquiteturais

### 3.1 Backend em camadas

O backend deve seguir a cadeia abaixo:

`Route -> Middleware -> Controller -> Service -> Repository -> Lucid Model -> Database`

Responsabilidades:

- `Controller`: recebe a requisicao, valida entrada e monta a resposta.
- `Service`: concentra regras de negocio e fluxos atomicos.
- `Repository`: encapsula consultas e comandos no banco.
- `Model`: representa a tabela e suas relacoes no Lucid.
- `Validator`: define contratos de entrada com VineJS.
- `Transformer` ou `serialize`: padroniza a saida JSON.

### 3.2 Regra de dependencia

- Controllers podem depender de services.
- Services podem depender de repositories e do `db` para transacoes.
- Repositories podem depender apenas de models e infraestrutura do Lucid.
- Models nao devem conter regra de negocio de fluxo.
- Controllers nao devem decidir regra bancaria.

### 3.3 API orientada a JSON

O backend deve responder em JSON de forma consistente:

- sucesso: `{ data: ... }`
- erro: `{ message, code?, errors? }`

O middleware `force_json_response_middleware.ts` e o `api_provider.ts` ja ajudam a manter esse contrato.

---

## 4. Estrutura Alvo

### 4.1 Backend

```text
backend/
  app/
    controllers/
      auth_controller.ts
      clients_controller.ts
      accounts_controller.ts
      transactions_controller.ts
      investments_controller.ts
    middleware/
      auth_middleware.ts
      role_middleware.ts
    models/
      user.ts
      address.ts
      checking_account.ts
      transaction.ts
      investment.ts
    repositories/
      user_repository.ts
      checking_account_repository.ts
      transaction_repository.ts
      investment_repository.ts
    services/
      auth_service.ts
      client_service.ts
      account_service.ts
      transaction_service.ts
      investment_service.ts
    transformers/
    validators/
  database/
    migrations/
    seeders/
  providers/
  start/
```

### 4.2 Frontend

```text
frontend/
  src/
    app/
    assets/
    components/
    contexts/
    pages/
      auth/
      gerente/
      cliente/
    routes/
    services/
    types/
```

---

## 5. Dominios do BANIF

O sistema possui cinco agregados principais:

- `User`: representa gerente ou cliente.
- `Address`: endereco do usuario.
- `CheckingAccount`: conta corrente do usuario.
- `Transaction`: extrato de movimentacoes.
- `Investment`: aplicacoes e resgates.

Relacoes esperadas:

- um `User` possui um `Address`
- um `User` possui uma `CheckingAccount`
- uma `CheckingAccount` possui muitas `Transaction`
- uma `CheckingAccount` possui muitos `Investment`

---

## 6. Fluxos Principais

### 6.1 Autenticacao

1. Usuario envia email e senha.
2. Controller valida payload com VineJS.
3. Service autentica usuario e gera token.
4. Resposta retorna token e dados basicos do usuario.

### 6.2 Criacao de cliente pelo gerente

1. Gerente autenticado envia dados do cliente.
2. Controller valida payload.
3. Service cria usuario cliente, endereco e conta corrente.
4. Operacao deve ser tratada como fluxo atomico.

### 6.3 Pix

1. Cliente ou gerente autenticado informa conta destino e valor.
2. Service valida saldo e conta destino.
3. Atualiza conta origem e conta destino.
4. Registra `pix_envio` e `pix_recebimento`.
5. Todo o fluxo deve rodar em transacao.

### 6.4 Aplicacoes

1. Cliente aplica em `poupanca`.
2. Gerente aplica `titulos` ou `acoes` para uma conta de cliente.
3. O valor sai do saldo e gera registro em `investments`.
4. O resgate devolve o valor ao saldo e registra `resgate`.

---

## 7. Convencoes de Implementacao

### 7.1 Rotas

Todas as rotas da API devem ficar sob:

```text
/api/v1
```

Grupos recomendados:

- `/auth`
- `/account`
- `/clients`
- `/accounts`
- `/transactions`
- `/investments`

### 7.2 Nomes de arquivo

Seguir o estilo do projeto Adonis atual, em `snake_case`:

- `auth_controller.ts`
- `checking_account.ts`
- `transaction_service.ts`

### 7.3 Validacao

- Toda entrada HTTP deve passar por validator.
- Validacao estrutural fica no validator.
- Validacao de regra de negocio fica no service.

### 7.4 Transacoes de banco

Qualquer fluxo que altere mais de uma tabela ou mais de um saldo deve usar transacao do Lucid.

Exemplos:

- criar cliente + endereco + conta
- pix entre contas
- aplicar investimento
- resgatar investimento

---

## 8. Papeis e Autorizacao

Perfis:

- `gerente`
- `cliente`

Regras:

- gerente pode listar clientes, criar clientes e aplicar `titulos` e `acoes`
- cliente pode consultar propria conta, enviar pix e aplicar `poupanca`
- ambos podem consultar perfil, saldo e extrato proprio
- nenhuma rota de gerente deve ficar acessivel para cliente

Para isso, o projeto deve usar:

- middleware de autenticacao existente
- middleware novo de papel, por exemplo `role_middleware.ts`

---

## 9. Divergencias Atuais que Precisam Ser Corrigidas

Antes de implementar o restante do BANIF, o backend precisa ser alinhado com o schema ja criado:

- `UserSchema` usa campos como `nome`, `cpf` e `role`
- o model e os controllers atuais ainda usam `fullName`
- o transformer atual ainda expoe `fullName`
- o fluxo de `signup` atual e do starter, nao do dominio BANIF

Isso significa que o primeiro passo tecnico deve ser harmonizar model, validator, controller e transformer com o schema real do banco.

---

## 10. Sequencia Recomendada

1. Corrigir inconsistencias do scaffold atual do backend.
2. Implementar models e relacoes do dominio BANIF.
3. Criar repositories e services.
4. Fechar rotas e autorizacao por papel.
5. Popular banco com seeder de gerente e clientes.
6. Construir frontend com login, dashboards e paginas de operacao.
7. Validar fluxo completo com testes e smoke tests.

---

## 11. Definicao de Pronto

Consideraremos a arquitetura implementada corretamente quando:

- backend expor todas as rotas do BANIF em `/api/v1`
- regras de negocio estiverem em services
- acesso a banco estiver encapsulado em repositories
- frontend sair do scaffold e consumir a API real
- login separar gerente e cliente com navegacao protegida
- pix, extrato e investimentos funcionarem ponta a ponta

