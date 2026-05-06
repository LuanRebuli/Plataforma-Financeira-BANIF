# BANIF — Banking App Design Spec

Date: 2026-05-04  
Course: Desenvolvimento Web II — Avaliação B (1º Bimestre)

---

## 1. Overview

Banking control system with two modules: one for bank managers (gerentes) and one for clients (clientes). Built with React (frontend) + AdonisJS (backend).

---

## 2. Project Structure

```
web-avaliacao/
├── backend/    AdonisJS 6, port 3333
├── frontend/   React 18 + Vite, port 5173
├── ARCHITECTURE.md
└── docs/
```

Two independent projects. Frontend communicates with backend via REST API + Axios. CORS configured in AdonisJS. Auth via OAT (Opaque Access Tokens) — Bearer header on all protected routes.

---

## 3. Roles

| Role | Description |
|------|-------------|
| `gerente` | Bank manager — manages clients, applies ações/títulos |
| `cliente` | Bank client — manages own account, pix, poupança |

---

## 4. Data Model

### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | integer PK | auto-increment |
| nome | string | full name |
| email | string unique | login identifier |
| password | string | hashed (bcrypt) |
| cpf | string unique | 11 digits |
| role | enum | `gerente` \| `cliente` |
| created_at | timestamp | |
| updated_at | timestamp | |

### `addresses`
| Column | Type | Notes |
|--------|------|-------|
| id | integer PK | |
| user_id | FK → users | cascade delete |
| cidade | string | |
| estado | string | |
| rua | string | |
| numero | string | |

### `checking_accounts`
| Column | Type | Notes |
|--------|------|-------|
| id | integer PK | |
| user_id | FK → users | one per user |
| numero_conta | string unique | e.g. "12345-6" |
| numero_agencia | string | e.g. "0001" |
| saldo | decimal(15,2) | default 0 |
| created_at | timestamp | |
| updated_at | timestamp | |

### `transactions`
| Column | Type | Notes |
|--------|------|-------|
| id | integer PK | |
| account_id | FK → checking_accounts | |
| tipo | enum | `deposito` \| `saque` \| `pix_envio` \| `pix_recebimento` \| `aplicacao` \| `resgate` |
| valor | decimal(15,2) | always positive; sign determined by tipo |
| descricao | string | human-readable label |
| created_at | timestamp | |

> Extrato display rule: `deposito`, `pix_recebimento`, `resgate` → show with `+`. `saque`, `pix_envio`, `aplicacao` → show with `-`.
> `deposito` and `saque` are seeded only — no user-facing endpoint. They appear in extrato to demonstrate all transaction types.

### `investments`
| Column | Type | Notes |
|--------|------|-------|
| id | integer PK | |
| account_id | FK → checking_accounts | |
| tipo | enum | `poupanca` \| `titulos` \| `acoes` |
| valor | decimal(15,2) | principal only, no yield |
| status | enum | `ativo` \| `resgatado` |
| created_at | timestamp | |
| resgatado_at | timestamp nullable | set on redeem |

---

## 5. Backend Structure

Tech: AdonisJS 6, Lucid ORM, SQLite, VineJS validators, OAT auth.

Layered architecture (adapted from ARCHITECTURE.md):
- **Controllers** — validate input, delegate to Service, return HTTP response. No business logic.
- **Services** — all business rules (balance checks, account validation, atomic operations).
- **Repositories** — Lucid ORM queries only. No business logic.

```
backend/
├── app/
│   ├── controllers/
│   │   ├── AuthController.ts
│   │   ├── ClientsController.ts
│   │   ├── AccountsController.ts
│   │   ├── TransactionsController.ts
│   │   └── InvestmentsController.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── Address.ts
│   │   ├── CheckingAccount.ts
│   │   ├── Transaction.ts
│   │   └── Investment.ts
│   ├── services/
│   │   ├── AuthService.ts
│   │   ├── ClientService.ts
│   │   ├── AccountService.ts
│   │   ├── TransactionService.ts
│   │   └── InvestmentService.ts
│   ├── repositories/
│   │   ├── UserRepository.ts
│   │   ├── AccountRepository.ts
│   │   ├── TransactionRepository.ts
│   │   └── InvestmentRepository.ts
│   ├── validators/
│   │   ├── LoginValidator.ts
│   │   ├── CreateClientValidator.ts
│   │   ├── PixValidator.ts
│   │   └── InvestmentValidator.ts
│   └── middleware/
│       └── RoleMiddleware.ts
├── database/
│   ├── migrations/
│   │   ├── create_users_table.ts
│   │   ├── create_addresses_table.ts
│   │   ├── create_checking_accounts_table.ts
│   │   ├── create_transactions_table.ts
│   │   └── create_investments_table.ts
│   └── seeders/
│       └── MainSeeder.ts
└── start/
    └── routes.ts
```

### Seeder data
- 1 gerente: `gerente@banif.com` / `password123`
- 2 clientes: `joao@banif.com`, `maria@banif.com` / `password123`
- Each client has a checking account with R$ 5.000,00 initial balance
- Gerente also has a checking account (for Pix capability)

---

## 6. API Endpoints

### Auth
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/auth/login` | public | Returns OAT token + user info |
| POST | `/auth/logout` | auth | Revokes token |

### Clients (gerente only)
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/clients` | gerente | List all clients with account balance |
| POST | `/clients` | gerente | Create client + checking account |
| GET | `/clients/:id/statement` | gerente | View specific client's transaction history |

### Accounts
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/accounts/balance` | auth | Own account balance |
| GET | `/accounts/statement` | auth | Own transaction history |

### Transactions
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/transactions/pix` | auth | Send pix to another account |

**Pix flow:**
1. Validate `numero_conta_destino` exists
2. Validate sender `saldo >= valor`
3. DB transaction (atomic):
   - `sender.saldo -= valor`
   - `receiver.saldo += valor`
   - Insert `pix_envio` transaction for sender
   - Insert `pix_recebimento` transaction for receiver

### Investments
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/investments` | auth | List own investments |
| POST | `/investments` | auth | Create investment (deducts from saldo) |
| DELETE | `/investments/:id` | auth | Redeem — returns valor to saldo |

**POST /investments body:**
- Cliente: `{ tipo: "poupanca", valor }` — account derived from token
- Gerente: `{ tipo: "titulos"|"acoes", valor, account_id }` — must specify target client account

**Authorization rules:**
- `tipo: poupanca` → cliente only
- `tipo: titulos | acoes` → gerente only, `account_id` required
- Redeem: only the account owner can redeem their own investment

---

## 7. Frontend Structure

Tech: React 18, Vite, React Router v6, Axios, TypeScript.

Layout: fixed sidebar (option A) with role-specific navigation items.

```
frontend/src/
├── pages/
│   ├── Login.tsx
│   ├── gerente/
│   │   ├── Dashboard.tsx       ← client list table
│   │   ├── CreateClient.tsx    ← registration form
│   │   └── Investments.tsx     ← apply ações/títulos for client
│   └── cliente/
│       ├── Dashboard.tsx       ← balance + quick actions
│       ├── Statement.tsx       ← transaction list with +/-
│       ├── Pix.tsx             ← pix transfer form
│       └── Investments.tsx     ← apply/redeem poupança
├── components/
│   ├── Sidebar.tsx             ← role-aware nav links
│   ├── PrivateRoute.tsx        ← guards route by role
│   └── TransactionRow.tsx      ← row with +/- formatting
├── services/
│   └── api.ts                  ← axios instance, sets Bearer token
└── contexts/
    └── AuthContext.tsx          ← stores token + user, persists in localStorage
```

### Routes
```
/login                    → Login.tsx (public)
/gerente                  → gerente/Dashboard.tsx (gerente only)
/gerente/clientes/novo    → gerente/CreateClient.tsx
/gerente/aplicacoes       → gerente/Investments.tsx
/cliente                  → cliente/Dashboard.tsx (cliente only)
/cliente/extrato          → cliente/Statement.tsx
/cliente/pix              → cliente/Pix.tsx
/cliente/aplicacoes       → cliente/Investments.tsx
```

After login → redirect to `/gerente` or `/cliente` based on `user.role`. `PrivateRoute` redirects to `/login` if unauthenticated or wrong role.

---

## 8. Authorization Summary

| Feature | Gerente | Cliente |
|---------|---------|---------|
| Login | ✓ | ✓ |
| List clients | ✓ | ✗ |
| Create client + account | ✓ | ✗ |
| View own balance | ✓ | ✓ |
| View own statement | ✓ | ✓ |
| Pix transfer | ✓ | ✓ |
| Apply poupança | ✗ | ✓ |
| Apply títulos/ações | ✓ | ✗ |
| Redeem investments | ✓ (own) | ✓ (own) |

---

## 9. Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, React Router v6, Axios, TypeScript |
| Backend | AdonisJS 6, TypeScript |
| ORM | Lucid ORM |
| Database | SQLite (WAL mode) |
| Auth | OAT (Opaque Access Tokens) |
| Validation | VineJS (AdonisJS built-in) |
| Architecture | Clean layered: Controller → Service → Repository → Model |
