# Plano de Implementacao BANIF

Atualizado em: 2026-05-05
Baseado em: estado real do repositorio + `ARCHITECTURE.md` + `docs/superpowers/specs/2026-05-04-banif-design.md`

Legenda:

- `[x]` concluido no repositorio
- `[ ]` pendente

---

## 1. Diagnostico Atual

### Ja existe

- [x] Monorepo com `backend/` e `frontend/`
- [x] Backend AdonisJS configurado com SQLite
- [x] Frontend Vite configurado
- [x] Prefixo de API em `/api/v1`
- [x] Rotas base de autenticacao, logout e profile
- [x] Serializer padrao de respostas em `backend/providers/api_provider.ts`
- [x] Migrations do dominio BANIF
- [x] Schema gerado em `backend/database/schema.ts`

### Ainda falta ou esta inconsistente

- [ ] Model `User`, validators, controllers e transformer ainda seguem o starter e nao o schema BANIF
- [ ] Models de `Address`, `CheckingAccount`, `Transaction` e `Investment` ainda nao existem em `app/models`
- [ ] Nao existem repositories de dominio
- [ ] Nao existem services de negocio
- [ ] Nao existe middleware de papel (`gerente` e `cliente`)
- [ ] Nao existe seeder do BANIF
- [ ] Nao existem rotas de clientes, contas, pix e investimentos
- [ ] Frontend ainda esta no scaffold inicial do Vite

---

## 2. Ordem Recomendada de Execucao

### Fase A - Alinhar a base do backend

- [ ] Corrigir inconsistencia entre `fullName` e `nome`
- [ ] Ajustar `User` para refletir `nome`, `cpf` e `role`
- [ ] Ajustar transformer para expor os campos corretos do BANIF
- [ ] Revisar signup/login/profile para o dominio atual
- [ ] Decidir se o `signup` publico continua temporariamente ou se sera removido em favor do cadastro por gerente

Resultado esperado:

- o backend deixa de misturar scaffold generico com schema bancario

### Fase B - Fechar o dominio do banco

- [ ] Criar model `address.ts`
- [ ] Criar model `checking_account.ts`
- [ ] Criar model `transaction.ts`
- [ ] Criar model `investment.ts`
- [ ] Declarar relacoes entre os models
- [ ] Validar se `database/schema.ts` continua refletindo as migrations atuais

Resultado esperado:

- dominio persistido e navegavel via Lucid

### Fase C - Criar camada de acesso e negocio

- [ ] Criar `user_repository.ts`
- [ ] Criar `checking_account_repository.ts`
- [ ] Criar `transaction_repository.ts`
- [ ] Criar `investment_repository.ts`
- [ ] Criar `client_service.ts`
- [ ] Criar `account_service.ts`
- [ ] Criar `transaction_service.ts`
- [ ] Criar `investment_service.ts`

Regras importantes desta fase:

- controllers sem regra bancaria
- services com regras de saldo, perfil e autorizacao
- repositories com queries do Lucid

### Fase D - Auth e autorizacao por papel

- [ ] Criar `role_middleware.ts`
- [ ] Proteger rotas de gerente
- [ ] Proteger rotas autenticadas comuns
- [ ] Garantir que cliente nao acesse operacoes administrativas
- [ ] Garantir que gerente nao use fluxos exclusivos de cliente quando nao fizer sentido

### Fase E - Endpoints do BANIF

- [ ] `GET /api/v1/clients`
- [ ] `POST /api/v1/clients`
- [ ] `GET /api/v1/clients/:id/statement`
- [ ] `GET /api/v1/accounts/balance`
- [ ] `GET /api/v1/accounts/statement`
- [ ] `POST /api/v1/transactions/pix`
- [ ] `GET /api/v1/investments`
- [ ] `POST /api/v1/investments`
- [ ] `DELETE /api/v1/investments/:id`

### Fase F - Persistencia inicial e seed

- [ ] Criar `MainSeeder`
- [ ] Inserir 1 gerente
- [ ] Inserir pelo menos 2 clientes
- [ ] Criar contas correntes iniciais
- [ ] Criar transacoes iniciais de demonstracao

### Fase G - Fundacao do frontend

- [ ] Remover scaffold visual padrao do Vite
- [ ] Criar estrutura de rotas
- [ ] Criar `AuthContext`
- [ ] Criar `api.ts` com token Bearer
- [ ] Criar `PrivateRoute`
- [ ] Criar layout base com sidebar

### Fase H - Telas do gerente

- [ ] Tela de login
- [ ] Dashboard do gerente com lista de clientes
- [ ] Tela de cadastro de cliente
- [ ] Tela de aplicacoes para clientes

### Fase I - Telas do cliente

- [ ] Dashboard com saldo
- [ ] Tela de extrato
- [ ] Tela de pix
- [ ] Tela de aplicacoes e resgates

### Fase J - Testes e verificacao final

- [ ] Testar login de gerente
- [ ] Testar login de cliente
- [ ] Testar cadastro de cliente
- [ ] Testar pix com saldo suficiente
- [ ] Testar bloqueio de pix sem saldo
- [ ] Testar aplicacao e resgate
- [ ] Rodar `node ace test`
- [ ] Rodar `npm run build` no frontend

---

## 3. Prioridade Imediata

Se formos continuar a implementacao agora, a sequencia mais segura e:

1. Corrigir o backend base (`User`, validator, transformer, auth controllers).
2. Criar os models faltantes.
3. Implementar repositories e services.
4. Abrir as rotas de negocio.
5. So depois construir o frontend.

Motivo:

- hoje o maior risco e construir tela em cima de uma API que ainda nao representa o dominio final

---

## 4. Riscos Conhecidos

- O backend atual mistura nomenclatura do starter com nomenclatura do BANIF.
- O frontend ainda nao oferece nenhuma pista util do dominio.
- O `schema.ts` e gerado automaticamente e nao deve ser editado manualmente.
- Operacoes financeiras exigem transacao de banco para evitar inconsistencias.

---

## 5. Definicao de Conclusao

Este plano estara concluido quando:

- backend expuser todas as rotas do BANIF
- seed permitir testar gerente e cliente rapidamente
- frontend sair totalmente do scaffold e cobrir os dois perfis
- fluxo de login, pix, extrato e investimento funcionar ponta a ponta

