# BANIF - Especificacao Funcional

Data base: 2026-05-04
Ultima revisao: 2026-05-05
Projeto: Avaliacao B - Desenvolvimento Web II

---

## 1. Objetivo

Construir um sistema bancario academico chamado BANIF com:

- backend em AdonisJS
- frontend em React
- autenticacao por token
- dois perfis de acesso: `gerente` e `cliente`

O sistema deve permitir cadastro e operacao de contas correntes, extrato, pix e aplicacoes financeiras.

---

## 2. Estado Atual do Projeto

No momento da revisao desta especificacao:

- o backend ja existe e sobe com AdonisJS 6
- as migrations do dominio BANIF ja existem
- a autenticacao base do starter ja esta funcionando
- o frontend ainda esta no scaffold inicial do Vite

Portanto, esta especificacao descreve o produto alvo, nao apenas o que ja esta implementado.

---

## 3. Estrutura do Repositorio

```text
web-avaliacao/
  backend/        API REST AdonisJS 6
  frontend/       Aplicacao React + Vite
  docs/
  ARCHITECTURE.md
```

Integracao:

- frontend consome backend via Axios
- backend responde JSON
- autenticacao via Bearer token
- rotas da API sob `/api/v1`

---

## 4. Perfis de Usuario

### 4.1 Gerente

Pode:

- autenticar no sistema
- visualizar clientes
- cadastrar novos clientes
- consultar extrato de clientes
- aplicar `titulos` e `acoes` em contas de clientes
- consultar o proprio perfil

### 4.2 Cliente

Pode:

- autenticar no sistema
- consultar saldo proprio
- consultar extrato proprio
- enviar pix
- aplicar em `poupanca`
- resgatar investimentos proprios
- consultar o proprio perfil

---

## 5. Modelo de Dados

### 5.1 `users`

| Campo | Tipo | Observacao |
|---|---|---|
| `id` | integer PK | auto incremento |
| `nome` | string | nome completo |
| `email` | string unique | login |
| `password` | string | hash |
| `cpf` | string unique | identificador do cliente |
| `role` | enum | `gerente` ou `cliente` |
| `created_at` | timestamp | obrigatorio |
| `updated_at` | timestamp | nullable |

### 5.2 `addresses`

| Campo | Tipo | Observacao |
|---|---|---|
| `id` | integer PK | |
| `user_id` | FK -> users.id | cascade delete |
| `cidade` | string | |
| `estado` | string | |
| `rua` | string | |
| `numero` | string | |
| `created_at` | timestamp | obrigatorio |
| `updated_at` | timestamp | nullable |

### 5.3 `checking_accounts`

| Campo | Tipo | Observacao |
|---|---|---|
| `id` | integer PK | |
| `user_id` | FK -> users.id | uma conta por usuario |
| `numero_conta` | string unique | exemplo `12345-6` |
| `numero_agencia` | string | exemplo `0001` |
| `saldo` | decimal(15,2) | default 0 |
| `created_at` | timestamp | obrigatorio |
| `updated_at` | timestamp | nullable |

### 5.4 `transactions`

| Campo | Tipo | Observacao |
|---|---|---|
| `id` | integer PK | |
| `account_id` | FK -> checking_accounts.id | |
| `tipo` | enum | `deposito`, `saque`, `pix_envio`, `pix_recebimento`, `aplicacao`, `resgate` |
| `valor` | decimal(15,2) | sempre positivo |
| `descricao` | string | texto do extrato |
| `created_at` | timestamp | obrigatorio |
| `updated_at` | timestamp | nullable |

Regra de exibicao do extrato:

- `deposito`, `pix_recebimento`, `resgate` aparecem como entrada
- `saque`, `pix_envio`, `aplicacao` aparecem como saida

### 5.5 `investments`

| Campo | Tipo | Observacao |
|---|---|---|
| `id` | integer PK | |
| `account_id` | FK -> checking_accounts.id | |
| `tipo` | enum | `poupanca`, `titulos`, `acoes` |
| `valor` | decimal(15,2) | valor principal |
| `status` | enum | `ativo`, `resgatado` |
| `resgatado_at` | timestamp nullable | preenchido no resgate |
| `created_at` | timestamp | obrigatorio |
| `updated_at` | timestamp | nullable |

---

## 6. Regras de Negocio

### 6.1 Regras gerais

- todo usuario possui exatamente um papel
- todo cliente deve possuir uma conta corrente
- toda movimentacao relevante deve gerar item em `transactions`
- saldo nunca pode ficar negativo

### 6.2 Pix

- a conta destino deve existir
- a conta origem deve possuir saldo suficiente
- a operacao deve ser atomica
- devem ser registrados dois lancamentos:
  - `pix_envio` para a conta de origem
  - `pix_recebimento` para a conta de destino

### 6.3 Investimentos

- `poupanca` e exclusiva para cliente
- `titulos` e `acoes` sao exclusivos para gerente
- gerente precisa informar a conta alvo ao aplicar investimento para cliente
- resgate devolve o valor ao saldo e altera `status` para `resgatado`
- somente o dono da conta pode resgatar seu investimento

### 6.4 Cadastro de cliente

- apenas gerente pode cadastrar cliente
- cadastro deve criar:
  - usuario
  - endereco
  - conta corrente

---

## 7. Backend Alvo

### 7.1 Stack

- AdonisJS 6
- TypeScript
- Lucid ORM
- SQLite
- VineJS
- access tokens do AdonisJS

### 7.2 Estrutura logica

- `controllers`: entrada HTTP
- `services`: regras de negocio
- `repositories`: acesso ao banco
- `models`: entidades persistidas
- `validators`: contrato dos payloads
- `middleware`: autenticacao e autorizacao por papel

### 7.3 Rotas alvo

#### Auth

| Metodo | Rota | Acesso |
|---|---|---|
| POST | `/api/v1/auth/login` | publico |
| POST | `/api/v1/account/logout` | autenticado |
| GET | `/api/v1/account/profile` | autenticado |

#### Clients

| Metodo | Rota | Acesso |
|---|---|---|
| GET | `/api/v1/clients` | gerente |
| POST | `/api/v1/clients` | gerente |
| GET | `/api/v1/clients/:id/statement` | gerente |

#### Accounts

| Metodo | Rota | Acesso |
|---|---|---|
| GET | `/api/v1/accounts/balance` | autenticado |
| GET | `/api/v1/accounts/statement` | autenticado |

#### Transactions

| Metodo | Rota | Acesso |
|---|---|---|
| POST | `/api/v1/transactions/pix` | autenticado |

#### Investments

| Metodo | Rota | Acesso |
|---|---|---|
| GET | `/api/v1/investments` | autenticado |
| POST | `/api/v1/investments` | autenticado |
| DELETE | `/api/v1/investments/:id` | autenticado |

---

## 8. Frontend Alvo

### 8.1 Stack

- React 19
- Vite
- TypeScript
- Axios
- React Router

### 8.2 Paginas previstas

Publica:

- `/login`

Gerente:

- dashboard com lista de clientes
- formulario de cadastro de cliente
- pagina de aplicacoes para clientes

Cliente:

- dashboard com saldo
- pagina de extrato
- pagina de pix
- pagina de aplicacoes

### 8.3 Componentes previstos

- `AuthProvider`
- `PrivateRoute`
- `Sidebar`
- `TransactionRow`
- `api.ts` para integracao HTTP

---

## 9. Dados Iniciais Esperados

O sistema deve disponibilizar seed com:

- 1 gerente
- pelo menos 2 clientes
- contas correntes associadas
- transacoes iniciais suficientes para demonstrar extrato

Exemplo esperado:

- `gerente@banif.com`
- `joao@banif.com`
- `maria@banif.com`

---

## 10. Criterios de Aceite

O BANIF sera considerado funcional quando:

- o login funcionar com token
- o gerente conseguir cadastrar cliente
- o cliente conseguir consultar saldo e extrato
- pix atualizar origem, destino e transacoes corretamente
- aplicacoes descontarem saldo
- resgates devolverem saldo
- frontend consumir a API real sem depender do scaffold inicial

