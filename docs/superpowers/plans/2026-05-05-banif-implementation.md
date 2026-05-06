# BANIF Banking App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-stack banking app (BANIF) with AdonisJS API backend and React frontend, supporting gerente and cliente roles.

**Architecture:** Two independent projects in one repo — `backend/` (AdonisJS 6, SQLite, OAT auth) and `frontend/` (React 18 + Vite). Frontend calls backend REST API via Axios. Clean layered architecture: Controller → Service → Repository → Lucid Model.

**Tech Stack:** AdonisJS 6, Lucid ORM, SQLite, VineJS, OAT tokens, React 18, Vite, React Router v6, Axios, TypeScript, Japa (backend tests), Vitest + RTL (frontend tests).

---

## File Map

### Backend (`backend/`)
```
app/
  controllers/AuthController.ts
  controllers/ClientsController.ts
  controllers/AccountsController.ts
  controllers/TransactionsController.ts
  controllers/InvestmentsController.ts
  middleware/role_middleware.ts
  models/User.ts
  models/Address.ts
  models/CheckingAccount.ts
  models/Transaction.ts
  models/Investment.ts
  repositories/UserRepository.ts
  repositories/AccountRepository.ts
  repositories/TransactionRepository.ts
  repositories/InvestmentRepository.ts
  services/ClientService.ts
  services/AccountService.ts
  services/TransactionService.ts
  services/InvestmentService.ts
  validators/auth_validator.ts
  validators/client_validator.ts
  validators/pix_validator.ts
  validators/investment_validator.ts
database/
  migrations/ (5 files)
  seeders/MainSeeder.ts
start/routes.ts
config/cors.ts
```

### Frontend (`frontend/`)
```
src/
  contexts/AuthContext.tsx
  services/api.ts
  components/Sidebar.tsx
  components/PrivateRoute.tsx
  components/TransactionRow.tsx
  pages/Login.tsx
  pages/gerente/Dashboard.tsx
  pages/gerente/CreateClient.tsx
  pages/gerente/Investments.tsx
  pages/cliente/Dashboard.tsx
  pages/cliente/Statement.tsx
  pages/cliente/Pix.tsx
  pages/cliente/Investments.tsx
  App.tsx
  main.tsx
```

---

## PHASE 1 — Project Setup

### Task 1: Initialize repo + scaffold both projects

**Files:**
- Create: `backend/` (AdonisJS scaffold)
- Create: `frontend/` (Vite scaffold)
- Create: `.gitignore`

- [ ] **Step 1: Init git**

```bash
cd d:/Projects/web-avaliacao
git init
```

- [ ] **Step 2: Scaffold AdonisJS backend**

```bash
npm init adonisjs@latest backend -- --kit=api --db=sqlite --auth-guard=access_tokens
```

When prompted:
- Package manager: npm
- Configure auth: Yes
- Auth guard: Access tokens

- [ ] **Step 3: Install backend extra deps**

```bash
cd backend
npm install
```

- [ ] **Step 4: Scaffold React frontend**

```bash
cd d:/Projects/web-avaliacao
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install react-router-dom axios
npm install -D vitest @testing-library/react @testing-library/user-event jsdom @vitejs/plugin-react
```

- [ ] **Step 5: Create .gitignore**

```
node_modules/
dist/
.env
*.db
.superpowers/
```

- [ ] **Step 6: Verify backend starts**

```bash
cd d:/Projects/web-avaliacao/backend
cp .env.example .env
node ace serve --hmr
```

Expected: `Server is running on http://localhost:3333`

- [ ] **Step 7: Commit**

```bash
cd d:/Projects/web-avaliacao
git add backend/ frontend/ .gitignore
git commit -m "chore: scaffold AdonisJS backend and React frontend"
```

---

### Task 2: Backend migrations

**Files:**
- Create: `backend/database/migrations/1_create_users_table.ts`
- Create: `backend/database/migrations/2_create_addresses_table.ts`
- Create: `backend/database/migrations/3_create_checking_accounts_table.ts`
- Create: `backend/database/migrations/4_create_transactions_table.ts`
- Create: `backend/database/migrations/5_create_investments_table.ts`

- [ ] **Step 1: Generate migration files**

```bash
cd backend
node ace make:migration create_users_table
node ace make:migration create_addresses_table
node ace make:migration create_checking_accounts_table
node ace make:migration create_transactions_table
node ace make:migration create_investments_table
```

- [ ] **Step 2: Write users migration**

Find the generated file at `database/migrations/*_create_users_table.ts` and replace its content:

```typescript
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('nome').notNullable()
      table.string('email').unique().notNullable()
      table.string('password').notNullable()
      table.string('cpf').unique().notNullable()
      table.enum('role', ['gerente', 'cliente']).notNullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

- [ ] **Step 3: Write addresses migration**

```typescript
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'addresses'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE')
      table.string('cidade').notNullable()
      table.string('estado').notNullable()
      table.string('rua').notNullable()
      table.string('numero').notNullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

- [ ] **Step 4: Write checking_accounts migration**

```typescript
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'checking_accounts'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('user_id').unsigned().unique().references('id').inTable('users').onDelete('CASCADE')
      table.string('numero_conta').unique().notNullable()
      table.string('numero_agencia').notNullable()
      table.decimal('saldo', 15, 2).defaultTo(0)
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

- [ ] **Step 5: Write transactions migration**

```typescript
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'transactions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('account_id').unsigned().references('id').inTable('checking_accounts').onDelete('CASCADE')
      table.enum('tipo', ['deposito', 'saque', 'pix_envio', 'pix_recebimento', 'aplicacao', 'resgate']).notNullable()
      table.decimal('valor', 15, 2).notNullable()
      table.string('descricao').notNullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

- [ ] **Step 6: Write investments migration**

```typescript
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'investments'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('account_id').unsigned().references('id').inTable('checking_accounts').onDelete('CASCADE')
      table.enum('tipo', ['poupanca', 'titulos', 'acoes']).notNullable()
      table.decimal('valor', 15, 2).notNullable()
      table.enum('status', ['ativo', 'resgatado']).defaultTo('ativo')
      table.timestamp('resgatado_at').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
```

- [ ] **Step 7: Run migrations**

```bash
cd backend
node ace migration:run
```

Expected: 5 tables created + `auth_access_tokens` table from auth package.

- [ ] **Step 8: Commit**

```bash
git add backend/database/migrations/
git commit -m "feat: add all database migrations"
```

---

### Task 3: Lucid models

**Files:**
- Modify: `backend/app/models/User.ts`
- Create: `backend/app/models/Address.ts`
- Create: `backend/app/models/CheckingAccount.ts`
- Create: `backend/app/models/Transaction.ts`
- Create: `backend/app/models/Investment.ts`

- [ ] **Step 1: Generate models**

```bash
cd backend
node ace make:model Address
node ace make:model CheckingAccount
node ace make:model Transaction
node ace make:model Investment
```

- [ ] **Step 2: Write User model**

Replace `app/models/User.ts`:

```typescript
import { DateTime } from 'luxon'
import { BaseModel, column, hasOne, hasMany } from '@adonisjs/lucid/orm'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import hash from '@adonisjs/core/services/hash'
import type { HasOne, HasMany } from '@adonisjs/lucid/types/relations'
import Address from '#models/address'
import CheckingAccount from '#models/checking_account'

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class User extends compose(BaseModel, AuthFinder) {
  static accessTokens = DbAccessTokensProvider.forModel(User)

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare nome: string

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare cpf: string

  @column()
  declare role: 'gerente' | 'cliente'

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @hasOne(() => Address)
  declare address: HasOne<typeof Address>

  @hasOne(() => CheckingAccount)
  declare checkingAccount: HasOne<typeof CheckingAccount>
}
```

- [ ] **Step 3: Write Address model**

Replace `app/models/Address.ts`:

```typescript
import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class Address extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare cidade: string

  @column()
  declare estado: string

  @column()
  declare rua: string

  @column()
  declare numero: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>
}
```

- [ ] **Step 4: Write CheckingAccount model**

Replace `app/models/CheckingAccount.ts`:

```typescript
import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Transaction from '#models/transaction'
import Investment from '#models/investment'

export default class CheckingAccount extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare numeroConta: string

  @column()
  declare numeroAgencia: string

  @column()
  declare saldo: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @hasMany(() => Transaction)
  declare transactions: HasMany<typeof Transaction>

  @hasMany(() => Investment)
  declare investments: HasMany<typeof Investment>
}
```

- [ ] **Step 5: Write Transaction model**

Replace `app/models/Transaction.ts`:

```typescript
import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import CheckingAccount from '#models/checking_account'

export default class Transaction extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare accountId: number

  @column()
  declare tipo: 'deposito' | 'saque' | 'pix_envio' | 'pix_recebimento' | 'aplicacao' | 'resgate'

  @column()
  declare valor: number

  @column()
  declare descricao: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => CheckingAccount)
  declare account: BelongsTo<typeof CheckingAccount>
}
```

- [ ] **Step 6: Write Investment model**

Replace `app/models/Investment.ts`:

```typescript
import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import CheckingAccount from '#models/checking_account'

export default class Investment extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare accountId: number

  @column()
  declare tipo: 'poupanca' | 'titulos' | 'acoes'

  @column()
  declare valor: number

  @column()
  declare status: 'ativo' | 'resgatado'

  @column.dateTime()
  declare resgatadoAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => CheckingAccount)
  declare account: BelongsTo<typeof CheckingAccount>
}
```

- [ ] **Step 7: Commit**

```bash
git add backend/app/models/
git commit -m "feat: add Lucid ORM models with relations"
```

---

### Task 4: Main seeder

**Files:**
- Create: `backend/database/seeders/MainSeeder.ts`

- [ ] **Step 1: Generate seeder**

```bash
cd backend
node ace make:seeder Main
```

- [ ] **Step 2: Write seeder**

Replace `database/seeders/MainSeeder.ts`:

```typescript
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Address from '#models/address'
import CheckingAccount from '#models/checking_account'
import Transaction from '#models/transaction'
import hash from '@adonisjs/core/services/hash'

export default class MainSeeder extends BaseSeeder {
  async run() {
    const gerente = await User.create({
      nome: 'Admin Gerente',
      email: 'gerente@banif.com',
      password: await hash.make('password123'),
      cpf: '00000000000',
      role: 'gerente',
    })

    await Address.create({
      userId: gerente.id,
      cidade: 'Paranaguá',
      estado: 'PR',
      rua: 'Rua das Flores',
      numero: '100',
    })

    const gerenteAccount = await CheckingAccount.create({
      userId: gerente.id,
      numeroConta: '00001-0',
      numeroAgencia: '0001',
      saldo: 10000,
    })

    await Transaction.create({
      accountId: gerenteAccount.id,
      tipo: 'deposito',
      valor: 10000,
      descricao: 'Depósito inicial',
    })

    const joao = await User.create({
      nome: 'João Silva',
      email: 'joao@banif.com',
      password: await hash.make('password123'),
      cpf: '11111111111',
      role: 'cliente',
    })

    await Address.create({
      userId: joao.id,
      cidade: 'Paranaguá',
      estado: 'PR',
      rua: 'Av. Brasil',
      numero: '200',
    })

    const joaoAccount = await CheckingAccount.create({
      userId: joao.id,
      numeroConta: '12345-6',
      numeroAgencia: '0001',
      saldo: 5000,
    })

    await Transaction.create({
      accountId: joaoAccount.id,
      tipo: 'deposito',
      valor: 6000,
      descricao: 'Depósito inicial',
    })

    await Transaction.create({
      accountId: joaoAccount.id,
      tipo: 'saque',
      valor: 1000,
      descricao: 'Saque em caixa',
    })

    const maria = await User.create({
      nome: 'Maria Souza',
      email: 'maria@banif.com',
      password: await hash.make('password123'),
      cpf: '22222222222',
      role: 'cliente',
    })

    await Address.create({
      userId: maria.id,
      cidade: 'Curitiba',
      estado: 'PR',
      rua: 'Rua XV',
      numero: '300',
    })

    const mariaAccount = await CheckingAccount.create({
      userId: maria.id,
      numeroConta: '98765-4',
      numeroAgencia: '0001',
      saldo: 5000,
    })

    await Transaction.create({
      accountId: mariaAccount.id,
      tipo: 'deposito',
      valor: 5000,
      descricao: 'Depósito inicial',
    })
  }
}
```

- [ ] **Step 3: Run seeder**

```bash
node ace db:seed
```

Expected: no errors, 3 users created.

- [ ] **Step 4: Commit**

```bash
git add backend/database/seeders/
git commit -m "feat: add main seeder with gerente and 2 clientes"
```

---

## PHASE 2 — Backend Auth

### Task 5: Auth validator + controller + routes

**Files:**
- Create: `backend/app/validators/auth_validator.ts`
- Create: `backend/app/controllers/AuthController.ts`
- Modify: `backend/start/routes.ts`
- Modify: `backend/config/cors.ts`

- [ ] **Step 1: Write auth validator**

Create `app/validators/auth_validator.ts`:

```typescript
import vine from '@vinejs/vine'

export const loginValidator = vine.compile(
  vine.object({
    email: vine.string().email(),
    password: vine.string().minLength(6),
  })
)
```

- [ ] **Step 2: Write AuthController**

Create `app/controllers/AuthController.ts`:

```typescript
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { loginValidator } from '#validators/auth_validator'

export default class AuthController {
  async login({ request, response }: HttpContext) {
    const { email, password } = await request.validateUsing(loginValidator)

    const user = await User.verifyCredentials(email, password)
    const token = await User.accessTokens.create(user)

    return response.ok({
      token: token.value!.release(),
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role,
      },
    })
  }

  async logout({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    await User.accessTokens.delete(user, user.currentAccessToken.identifier)
    return response.ok({ message: 'Logout realizado com sucesso' })
  }
}
```

- [ ] **Step 3: Configure CORS**

Replace `config/cors.ts`:

```typescript
import { defineConfig } from '@adonisjs/cors'

const corsConfig = defineConfig({
  enabled: true,
  origin: ['http://localhost:5173'],
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
  headers: true,
  exposeHeaders: [],
  credentials: true,
  maxAge: 90,
})

export default corsConfig
```

- [ ] **Step 4: Write initial routes**

Replace `start/routes.ts`:

```typescript
import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const AuthController = () => import('#controllers/AuthController')
const ClientsController = () => import('#controllers/ClientsController')
const AccountsController = () => import('#controllers/AccountsController')
const TransactionsController = () => import('#controllers/TransactionsController')
const InvestmentsController = () => import('#controllers/InvestmentsController')

// Public
router.post('/auth/login', [AuthController, 'login'])

// Auth required
router.group(() => {
  router.post('/auth/logout', [AuthController, 'logout'])

  // Gerente only
  router.group(() => {
    router.get('/clients', [ClientsController, 'index'])
    router.post('/clients', [ClientsController, 'store'])
    router.get('/clients/:id/statement', [ClientsController, 'statement'])
  }).use(middleware.role({ roles: ['gerente'] }))

  // Both roles
  router.get('/accounts/balance', [AccountsController, 'balance'])
  router.get('/accounts/statement', [AccountsController, 'statement'])
  router.post('/transactions/pix', [TransactionsController, 'pix'])
  router.get('/investments', [InvestmentsController, 'index'])
  router.post('/investments', [InvestmentsController, 'store'])
  router.delete('/investments/:id', [InvestmentsController, 'destroy'])
}).use(middleware.auth())
```

- [ ] **Step 5: Register role middleware in kernel**

Open `start/kernel.ts` and add `role` to the named middleware export:

```typescript
export const middleware = router.named({
  auth: () => import('@adonisjs/auth/auth_middleware'),
  guest: () => import('#middleware/guest_middleware'),
  role: () => import('#middleware/role_middleware'),
})
```

- [ ] **Step 6: Create role middleware**

```bash
cd backend
node ace make:middleware role
```

Replace `app/middleware/role_middleware.ts`:

```typescript
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

export default class RoleMiddleware {
  async handle(
    { auth, response }: HttpContext,
    next: NextFn,
    options: { roles: string[] }
  ) {
    const user = auth.getUserOrFail()
    if (!options.roles.includes(user.role)) {
      return response.forbidden({ message: 'Acesso negado' })
    }
    return next()
  }
}
```

- [ ] **Step 7: Test login manually**

```bash
cd backend
node ace serve --hmr
```

In another terminal:
```bash
curl -X POST http://localhost:3333/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"gerente@banif.com","password":"password123"}'
```

Expected: `{"token":"...","user":{"id":1,"nome":"Admin Gerente","email":"gerente@banif.com","role":"gerente"}}`

- [ ] **Step 8: Write auth functional test**

Create `backend/tests/functional/auth.spec.ts`:

```typescript
import { test } from '@japa/runner'

test.group('Auth', () => {
  test('login with valid credentials returns token', async ({ client }) => {
    const response = await client.post('/auth/login').json({
      email: 'gerente@banif.com',
      password: 'password123',
    })
    response.assertStatus(200)
    response.assertBodyContains({ user: { role: 'gerente' } })
    const body = response.body()
    assert(typeof body.token === 'string' && body.token.length > 0)
  })

  test('login with wrong password returns 400', async ({ client }) => {
    const response = await client.post('/auth/login').json({
      email: 'gerente@banif.com',
      password: 'wrongpassword',
    })
    response.assertStatus(400)
  })

  test('protected route without token returns 401', async ({ client }) => {
    const response = await client.get('/accounts/balance')
    response.assertStatus(401)
  })
})
```

- [ ] **Step 9: Run tests**

```bash
cd backend
node ace test
```

Expected: 3 tests pass.

- [ ] **Step 10: Commit**

```bash
git add backend/app/validators/auth_validator.ts backend/app/controllers/AuthController.ts \
  backend/app/middleware/role_middleware.ts backend/start/routes.ts backend/start/kernel.ts \
  backend/config/cors.ts backend/tests/
git commit -m "feat: add auth login/logout with OAT and role middleware"
```

---

## PHASE 3 — Backend Clients API

### Task 6: Clients — repository, service, controller

**Files:**
- Create: `backend/app/validators/client_validator.ts`
- Create: `backend/app/repositories/UserRepository.ts`
- Create: `backend/app/services/ClientService.ts`
- Create: `backend/app/controllers/ClientsController.ts`

- [ ] **Step 1: Write client validator**

Create `app/validators/client_validator.ts`:

```typescript
import vine from '@vinejs/vine'

export const createClientValidator = vine.compile(
  vine.object({
    nome: vine.string().minLength(3),
    email: vine.string().email(),
    password: vine.string().minLength(6),
    cpf: vine.string().fixedLength(11),
    cidade: vine.string().minLength(2),
    estado: vine.string().fixedLength(2),
    rua: vine.string().minLength(3),
    numero: vine.string().minLength(1),
    numero_conta: vine.string().minLength(4),
    numero_agencia: vine.string().minLength(4),
    saldo_inicial: vine.number().min(0).optional(),
  })
)
```

- [ ] **Step 2: Write UserRepository**

Create `app/repositories/UserRepository.ts`:

```typescript
import User from '#models/user'
import Address from '#models/address'
import CheckingAccount from '#models/checking_account'

export default class UserRepository {
  async findAll() {
    return User.query()
      .where('role', 'cliente')
      .preload('address')
      .preload('checkingAccount')
  }

  async findById(id: number) {
    return User.query()
      .where('id', id)
      .preload('address')
      .preload('checkingAccount')
      .firstOrFail()
  }

  async findByEmail(email: string) {
    return User.findBy('email', email)
  }

  async findByCpf(cpf: string) {
    return User.findBy('cpf', cpf)
  }

  async createWithAddressAndAccount(data: {
    nome: string
    email: string
    password: string
    cpf: string
    cidade: string
    estado: string
    rua: string
    numero: string
    numeroConta: string
    numeroAgencia: string
    saldoInicial: number
  }) {
    const user = await User.create({
      nome: data.nome,
      email: data.email,
      password: data.password,
      cpf: data.cpf,
      role: 'cliente',
    })

    await Address.create({
      userId: user.id,
      cidade: data.cidade,
      estado: data.estado,
      rua: data.rua,
      numero: data.numero,
    })

    await CheckingAccount.create({
      userId: user.id,
      numeroConta: data.numeroConta,
      numeroAgencia: data.numeroAgencia,
      saldo: data.saldoInicial,
    })

    return user
  }
}
```

- [ ] **Step 3: Write ClientService**

Create `app/services/ClientService.ts`:

```typescript
import hash from '@adonisjs/core/services/hash'
import UserRepository from '#repositories/UserRepository'

export default class ClientService {
  constructor(private userRepository = new UserRepository()) {}

  async listClients() {
    const users = await this.userRepository.findAll()
    return users.map((u) => ({
      id: u.id,
      nome: u.nome,
      email: u.email,
      cpf: u.cpf,
      address: u.address,
      account: u.checkingAccount
        ? {
            id: u.checkingAccount.id,
            numeroConta: u.checkingAccount.numeroConta,
            numeroAgencia: u.checkingAccount.numeroAgencia,
            saldo: u.checkingAccount.saldo,
          }
        : null,
    }))
  }

  async createClient(data: {
    nome: string
    email: string
    password: string
    cpf: string
    cidade: string
    estado: string
    rua: string
    numero: string
    numero_conta: string
    numero_agencia: string
    saldo_inicial?: number
  }) {
    const existingEmail = await this.userRepository.findByEmail(data.email)
    if (existingEmail) {
      throw new Error('EMAIL_IN_USE')
    }

    const existingCpf = await this.userRepository.findByCpf(data.cpf)
    if (existingCpf) {
      throw new Error('CPF_IN_USE')
    }

    const hashedPassword = await hash.make(data.password)

    return this.userRepository.createWithAddressAndAccount({
      nome: data.nome,
      email: data.email,
      password: hashedPassword,
      cpf: data.cpf,
      cidade: data.cidade,
      estado: data.estado,
      rua: data.rua,
      numero: data.numero,
      numeroConta: data.numero_conta,
      numeroAgencia: data.numero_agencia,
      saldoInicial: data.saldo_inicial ?? 0,
    })
  }

  async getClientStatement(clientId: number) {
    const user = await this.userRepository.findById(clientId)
    const account = user.checkingAccount
    if (!account) {
      throw new Error('ACCOUNT_NOT_FOUND')
    }
    await account.load('transactions', (q) => q.orderBy('created_at', 'desc'))
    return account.transactions
  }
}
```

- [ ] **Step 4: Write ClientsController**

Create `app/controllers/ClientsController.ts`:

```typescript
import type { HttpContext } from '@adonisjs/core/http'
import ClientService from '#services/ClientService'
import { createClientValidator } from '#validators/client_validator'

const clientService = new ClientService()

export default class ClientsController {
  async index({ response }: HttpContext) {
    const clients = await clientService.listClients()
    return response.ok(clients)
  }

  async store({ request, response }: HttpContext) {
    const data = await request.validateUsing(createClientValidator)

    try {
      const client = await clientService.createClient(data)
      return response.created({ id: client.id, nome: client.nome, email: client.email })
    } catch (error) {
      if (error.message === 'EMAIL_IN_USE') {
        return response.conflict({ message: 'E-mail já cadastrado' })
      }
      if (error.message === 'CPF_IN_USE') {
        return response.conflict({ message: 'CPF já cadastrado' })
      }
      throw error
    }
  }

  async statement({ params, response }: HttpContext) {
    try {
      const transactions = await clientService.getClientStatement(params.id)
      return response.ok(transactions)
    } catch (error) {
      if (error.message === 'ACCOUNT_NOT_FOUND') {
        return response.notFound({ message: 'Conta não encontrada' })
      }
      throw error
    }
  }
}
```

- [ ] **Step 5: Test create client manually**

```bash
# Get token first
TOKEN=$(curl -s -X POST http://localhost:3333/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"gerente@banif.com","password":"password123"}' | jq -r '.token')

curl -X POST http://localhost:3333/clients \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "nome":"Carlos Teste","email":"carlos@banif.com","password":"password123",
    "cpf":"33333333333","cidade":"Paranaguá","estado":"PR",
    "rua":"Rua Teste","numero":"1","numero_conta":"11111-1","numero_agencia":"0001"
  }'
```

Expected: `201` with `{id, nome, email}`.

- [ ] **Step 6: Commit**

```bash
git add backend/app/validators/client_validator.ts backend/app/repositories/UserRepository.ts \
  backend/app/services/ClientService.ts backend/app/controllers/ClientsController.ts
git commit -m "feat: add clients CRUD for gerente"
```

---

## PHASE 4 — Backend Accounts API

### Task 7: Accounts — balance + statement

**Files:**
- Create: `backend/app/repositories/AccountRepository.ts`
- Create: `backend/app/repositories/TransactionRepository.ts`
- Create: `backend/app/services/AccountService.ts`
- Create: `backend/app/controllers/AccountsController.ts`

- [ ] **Step 1: Write AccountRepository**

Create `app/repositories/AccountRepository.ts`:

```typescript
import CheckingAccount from '#models/checking_account'

export default class AccountRepository {
  async findByUserId(userId: number) {
    return CheckingAccount.query().where('user_id', userId).firstOrFail()
  }

  async findByNumeroConta(numeroConta: string) {
    return CheckingAccount.findBy('numero_conta', numeroConta)
  }

  async save(account: CheckingAccount) {
    return account.save()
  }
}
```

- [ ] **Step 2: Write TransactionRepository**

Create `app/repositories/TransactionRepository.ts`:

```typescript
import Transaction from '#models/transaction'

export default class TransactionRepository {
  async findByAccountId(accountId: number) {
    return Transaction.query()
      .where('account_id', accountId)
      .orderBy('created_at', 'desc')
  }

  async create(data: {
    accountId: number
    tipo: Transaction['tipo']
    valor: number
    descricao: string
  }) {
    return Transaction.create(data)
  }
}
```

- [ ] **Step 3: Write AccountService**

Create `app/services/AccountService.ts`:

```typescript
import AccountRepository from '#repositories/AccountRepository'
import TransactionRepository from '#repositories/TransactionRepository'

export default class AccountService {
  constructor(
    private accountRepository = new AccountRepository(),
    private transactionRepository = new TransactionRepository()
  ) {}

  async getBalance(userId: number) {
    const account = await this.accountRepository.findByUserId(userId)
    return {
      numeroConta: account.numeroConta,
      numeroAgencia: account.numeroAgencia,
      saldo: account.saldo,
    }
  }

  async getStatement(userId: number) {
    const account = await this.accountRepository.findByUserId(userId)
    const transactions = await this.transactionRepository.findByAccountId(account.id)
    return transactions.map((t) => ({
      id: t.id,
      tipo: t.tipo,
      valor: t.valor,
      descricao: t.descricao,
      sinal: ['deposito', 'pix_recebimento', 'resgate'].includes(t.tipo) ? '+' : '-',
      createdAt: t.createdAt,
    }))
  }
}
```

- [ ] **Step 4: Write AccountsController**

Create `app/controllers/AccountsController.ts`:

```typescript
import type { HttpContext } from '@adonisjs/core/http'
import AccountService from '#services/AccountService'

const accountService = new AccountService()

export default class AccountsController {
  async balance({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const balance = await accountService.getBalance(user.id)
    return response.ok(balance)
  }

  async statement({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const transactions = await accountService.getStatement(user.id)
    return response.ok(transactions)
  }
}
```

- [ ] **Step 5: Test balance**

```bash
TOKEN=$(curl -s -X POST http://localhost:3333/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"joao@banif.com","password":"password123"}' | jq -r '.token')

curl http://localhost:3333/accounts/balance \
  -H "Authorization: Bearer $TOKEN"
```

Expected: `{"numeroConta":"12345-6","numeroAgencia":"0001","saldo":5000}`

- [ ] **Step 6: Commit**

```bash
git add backend/app/repositories/AccountRepository.ts backend/app/repositories/TransactionRepository.ts \
  backend/app/services/AccountService.ts backend/app/controllers/AccountsController.ts
git commit -m "feat: add balance and statement endpoints"
```

---

## PHASE 5 — Backend Pix

### Task 8: Pix transfer — service + controller

**Files:**
- Create: `backend/app/validators/pix_validator.ts`
- Create: `backend/app/services/TransactionService.ts`
- Create: `backend/app/controllers/TransactionsController.ts`

- [ ] **Step 1: Write pix validator**

Create `app/validators/pix_validator.ts`:

```typescript
import vine from '@vinejs/vine'

export const pixValidator = vine.compile(
  vine.object({
    numero_conta_destino: vine.string().minLength(1),
    valor: vine.number().positive(),
  })
)
```

- [ ] **Step 2: Write TransactionService**

Create `app/services/TransactionService.ts`:

```typescript
import db from '@adonisjs/lucid/services/db'
import AccountRepository from '#repositories/AccountRepository'
import TransactionRepository from '#repositories/TransactionRepository'

export default class TransactionService {
  constructor(
    private accountRepository = new AccountRepository(),
    private transactionRepository = new TransactionRepository()
  ) {}

  async pix(senderUserId: number, numeroConta: string, valor: number) {
    const senderAccount = await this.accountRepository.findByUserId(senderUserId)

    if (senderAccount.numeroConta === numeroConta) {
      throw new Error('SAME_ACCOUNT')
    }

    const receiverAccount = await this.accountRepository.findByNumeroConta(numeroConta)
    if (!receiverAccount) {
      throw new Error('ACCOUNT_NOT_FOUND')
    }

    if (senderAccount.saldo < valor) {
      throw new Error('INSUFFICIENT_FUNDS')
    }

    await db.transaction(async (trx) => {
      senderAccount.saldo = parseFloat((senderAccount.saldo - valor).toFixed(2))
      await senderAccount.useTransaction(trx).save()

      receiverAccount.saldo = parseFloat((receiverAccount.saldo + valor).toFixed(2))
      await receiverAccount.useTransaction(trx).save()

      await Transaction.useTransaction(trx).create({
        accountId: senderAccount.id,
        tipo: 'pix_envio',
        valor,
        descricao: `Pix enviado para conta ${numeroConta}`,
      })

      await Transaction.useTransaction(trx).create({
        accountId: receiverAccount.id,
        tipo: 'pix_recebimento',
        valor,
        descricao: `Pix recebido de conta ${senderAccount.numeroConta}`,
      })
    })
  }
}
```

Add the missing import at the top of `TransactionService.ts`:

```typescript
import Transaction from '#models/transaction'
```

- [ ] **Step 3: Write TransactionsController**

Create `app/controllers/TransactionsController.ts`:

```typescript
import type { HttpContext } from '@adonisjs/core/http'
import TransactionService from '#services/TransactionService'
import { pixValidator } from '#validators/pix_validator'

const transactionService = new TransactionService()

export default class TransactionsController {
  async pix({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const { numero_conta_destino, valor } = await request.validateUsing(pixValidator)

    try {
      await transactionService.pix(user.id, numero_conta_destino, valor)
      return response.ok({ message: 'Pix realizado com sucesso' })
    } catch (error) {
      if (error.message === 'INSUFFICIENT_FUNDS') {
        return response.badRequest({ message: 'Saldo insuficiente' })
      }
      if (error.message === 'ACCOUNT_NOT_FOUND') {
        return response.notFound({ message: 'Conta de destino não encontrada' })
      }
      if (error.message === 'SAME_ACCOUNT') {
        return response.badRequest({ message: 'Não é possível enviar Pix para a própria conta' })
      }
      throw error
    }
  }
}
```

- [ ] **Step 4: Write Pix service unit test**

Create `backend/tests/unit/transaction_service.spec.ts`:

```typescript
import { test } from '@japa/runner'

test.group('TransactionService.pix', () => {
  test('throws INSUFFICIENT_FUNDS when saldo < valor', async ({ assert }) => {
    const TransactionService = (await import('#services/TransactionService')).default

    const mockAccountRepo = {
      findByUserId: async () => ({ id: 1, numeroConta: '11111-1', saldo: 100, useTransaction: (trx: any) => ({ save: async () => {} }), save: async () => {} }),
      findByNumeroConta: async () => ({ id: 2, numeroConta: '22222-2', saldo: 0, useTransaction: (trx: any) => ({ save: async () => {} }), save: async () => {} }),
    } as any

    const service = new TransactionService(mockAccountRepo, {} as any)

    await assert.rejects(() => service.pix(1, '22222-2', 500), 'INSUFFICIENT_FUNDS')
  })

  test('throws ACCOUNT_NOT_FOUND when destination does not exist', async ({ assert }) => {
    const TransactionService = (await import('#services/TransactionService')).default

    const mockAccountRepo = {
      findByUserId: async () => ({ id: 1, numeroConta: '11111-1', saldo: 1000 }),
      findByNumeroConta: async () => null,
    } as any

    const service = new TransactionService(mockAccountRepo, {} as any)

    await assert.rejects(() => service.pix(1, '99999-9', 100), 'ACCOUNT_NOT_FOUND')
  })
})
```

- [ ] **Step 5: Run unit tests**

```bash
cd backend
node ace test --files="tests/unit/**"
```

Expected: 2 tests pass.

- [ ] **Step 6: Test pix manually**

```bash
JOAO=$(curl -s -X POST http://localhost:3333/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"joao@banif.com","password":"password123"}' | jq -r '.token')

curl -X POST http://localhost:3333/transactions/pix \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $JOAO" \
  -d '{"numero_conta_destino":"98765-4","valor":100}'
```

Expected: `{"message":"Pix realizado com sucesso"}`

- [ ] **Step 7: Commit**

```bash
git add backend/app/validators/pix_validator.ts backend/app/services/TransactionService.ts \
  backend/app/controllers/TransactionsController.ts backend/tests/unit/
git commit -m "feat: add pix transfer with atomic DB transaction"
```

---

## PHASE 6 — Backend Investments

### Task 9: Investments — repository, service, controller

**Files:**
- Create: `backend/app/validators/investment_validator.ts`
- Create: `backend/app/repositories/InvestmentRepository.ts`
- Create: `backend/app/services/InvestmentService.ts`
- Create: `backend/app/controllers/InvestmentsController.ts`

- [ ] **Step 1: Write investment validator**

Create `app/validators/investment_validator.ts`:

```typescript
import vine from '@vinejs/vine'

export const createInvestmentValidator = vine.compile(
  vine.object({
    tipo: vine.enum(['poupanca', 'titulos', 'acoes']),
    valor: vine.number().positive(),
    account_id: vine.number().optional(),
  })
)
```

- [ ] **Step 2: Write InvestmentRepository**

Create `app/repositories/InvestmentRepository.ts`:

```typescript
import Investment from '#models/investment'
import { DateTime } from 'luxon'

export default class InvestmentRepository {
  async findByAccountId(accountId: number) {
    return Investment.query().where('account_id', accountId).orderBy('created_at', 'desc')
  }

  async findById(id: number) {
    return Investment.findOrFail(id)
  }

  async create(data: { accountId: number; tipo: Investment['tipo']; valor: number }) {
    return Investment.create({ ...data, status: 'ativo' })
  }

  async redeem(investment: Investment) {
    investment.status = 'resgatado'
    investment.resgatadoAt = DateTime.now()
    return investment.save()
  }
}
```

- [ ] **Step 3: Write InvestmentService**

Create `app/services/InvestmentService.ts`:

```typescript
import db from '@adonisjs/lucid/services/db'
import AccountRepository from '#repositories/AccountRepository'
import InvestmentRepository from '#repositories/InvestmentRepository'
import TransactionRepository from '#repositories/TransactionRepository'
import Transaction from '#models/transaction'

export default class InvestmentService {
  constructor(
    private accountRepository = new AccountRepository(),
    private investmentRepository = new InvestmentRepository(),
    private transactionRepository = new TransactionRepository()
  ) {}

  async listInvestments(userId: number) {
    const account = await this.accountRepository.findByUserId(userId)
    return this.investmentRepository.findByAccountId(account.id)
  }

  async createInvestment(
    userId: number,
    userRole: string,
    tipo: 'poupanca' | 'titulos' | 'acoes',
    valor: number,
    targetAccountId?: number
  ) {
    const gerenteTypes = ['titulos', 'acoes']
    const clienteTypes = ['poupanca']

    if (userRole === 'cliente' && gerenteTypes.includes(tipo)) {
      throw new Error('FORBIDDEN_TYPE')
    }
    if (userRole === 'gerente' && clienteTypes.includes(tipo)) {
      throw new Error('FORBIDDEN_TYPE')
    }

    let account
    if (userRole === 'gerente') {
      if (!targetAccountId) throw new Error('ACCOUNT_REQUIRED')
      const { default: CheckingAccount } = await import('#models/checking_account')
      account = await CheckingAccount.findOrFail(targetAccountId)
    } else {
      account = await this.accountRepository.findByUserId(userId)
    }

    if (account.saldo < valor) {
      throw new Error('INSUFFICIENT_FUNDS')
    }

    await db.transaction(async (trx) => {
      account.saldo = parseFloat((account.saldo - valor).toFixed(2))
      await account.useTransaction(trx).save()

      await this.investmentRepository.create({ accountId: account.id, tipo, valor })

      await Transaction.useTransaction(trx).create({
        accountId: account.id,
        tipo: 'aplicacao',
        valor,
        descricao: `Aplicação em ${tipo}`,
      })
    })
  }

  async redeemInvestment(userId: number, investmentId: number) {
    const account = await this.accountRepository.findByUserId(userId)
    const investment = await this.investmentRepository.findById(investmentId)

    if (investment.accountId !== account.id) {
      throw new Error('FORBIDDEN')
    }
    if (investment.status === 'resgatado') {
      throw new Error('ALREADY_REDEEMED')
    }

    await db.transaction(async (trx) => {
      account.saldo = parseFloat((account.saldo + investment.valor).toFixed(2))
      await account.useTransaction(trx).save()

      investment.status = 'resgatado'
      const { DateTime } = await import('luxon')
      investment.resgatadoAt = DateTime.now()
      await investment.useTransaction(trx).save()

      await Transaction.useTransaction(trx).create({
        accountId: account.id,
        tipo: 'resgate',
        valor: investment.valor,
        descricao: `Resgate de ${investment.tipo}`,
      })
    })
  }
}
```

- [ ] **Step 4: Write InvestmentsController**

Create `app/controllers/InvestmentsController.ts`:

```typescript
import type { HttpContext } from '@adonisjs/core/http'
import InvestmentService from '#services/InvestmentService'
import { createInvestmentValidator } from '#validators/investment_validator'

const investmentService = new InvestmentService()

export default class InvestmentsController {
  async index({ auth, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const investments = await investmentService.listInvestments(user.id)
    return response.ok(investments)
  }

  async store({ auth, request, response }: HttpContext) {
    const user = auth.getUserOrFail()
    const { tipo, valor, account_id } = await request.validateUsing(createInvestmentValidator)

    try {
      await investmentService.createInvestment(user.id, user.role, tipo, valor, account_id)
      return response.created({ message: 'Aplicação realizada com sucesso' })
    } catch (error) {
      if (error.message === 'INSUFFICIENT_FUNDS') {
        return response.badRequest({ message: 'Saldo insuficiente' })
      }
      if (error.message === 'FORBIDDEN_TYPE') {
        return response.forbidden({ message: 'Tipo de aplicação não permitido para seu perfil' })
      }
      if (error.message === 'ACCOUNT_REQUIRED') {
        return response.badRequest({ message: 'account_id obrigatório para gerente' })
      }
      throw error
    }
  }

  async destroy({ auth, params, response }: HttpContext) {
    const user = auth.getUserOrFail()

    try {
      await investmentService.redeemInvestment(user.id, params.id)
      return response.ok({ message: 'Resgate realizado com sucesso' })
    } catch (error) {
      if (error.message === 'FORBIDDEN') {
        return response.forbidden({ message: 'Esta aplicação não pertence à sua conta' })
      }
      if (error.message === 'ALREADY_REDEEMED') {
        return response.badRequest({ message: 'Aplicação já resgatada' })
      }
      throw error
    }
  }
}
```

- [ ] **Step 5: Test investment manually**

```bash
JOAO=$(curl -s -X POST http://localhost:3333/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"joao@banif.com","password":"password123"}' | jq -r '.token')

curl -X POST http://localhost:3333/investments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $JOAO" \
  -d '{"tipo":"poupanca","valor":500}'
```

Expected: `201 {"message":"Aplicação realizada com sucesso"}`

- [ ] **Step 6: Commit**

```bash
git add backend/app/validators/investment_validator.ts \
  backend/app/repositories/InvestmentRepository.ts \
  backend/app/services/InvestmentService.ts \
  backend/app/controllers/InvestmentsController.ts
git commit -m "feat: add investments create, list, and redeem"
```

---

## PHASE 7 — Frontend Setup

### Task 10: Auth context + Axios + routing skeleton

**Files:**
- Modify: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`
- Create: `frontend/src/contexts/AuthContext.tsx`
- Create: `frontend/src/services/api.ts`
- Create: `frontend/src/components/PrivateRoute.tsx`

- [ ] **Step 1: Write api.ts**

Create `frontend/src/services/api.ts`:

```typescript
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3333',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('banif_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('banif_token')
      localStorage.removeItem('banif_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
```

- [ ] **Step 2: Write AuthContext**

Create `frontend/src/contexts/AuthContext.tsx`:

```typescript
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import api from '../services/api'

interface User {
  id: number
  nome: string
  email: string
  role: 'gerente' | 'cliente'
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('banif_user')
    return stored ? JSON.parse(stored) : null
  })
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('banif_token')
  )

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password })
    setToken(data.token)
    setUser(data.user)
    localStorage.setItem('banif_token', data.token)
    localStorage.setItem('banif_user', JSON.stringify(data.user))
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setToken(null)
      setUser(null)
      localStorage.removeItem('banif_token')
      localStorage.removeItem('banif_user')
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
```

- [ ] **Step 3: Write PrivateRoute**

Create `frontend/src/components/PrivateRoute.tsx`:

```typescript
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface Props {
  children: React.ReactNode
  role: 'gerente' | 'cliente'
}

export default function PrivateRoute({ children, role }: Props) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to="/login" replace />
  return <>{children}</>
}
```

- [ ] **Step 4: Write App.tsx with routing**

Create `frontend/src/App.tsx`:

```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Login from './pages/Login'
import GerenteDashboard from './pages/gerente/Dashboard'
import GerenteCreateClient from './pages/gerente/CreateClient'
import GerenteInvestments from './pages/gerente/Investments'
import ClienteDashboard from './pages/cliente/Dashboard'
import ClienteStatement from './pages/cliente/Statement'
import ClientePix from './pages/cliente/Pix'
import ClienteInvestments from './pages/cliente/Investments'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/gerente" element={<PrivateRoute role="gerente"><GerenteDashboard /></PrivateRoute>} />
          <Route path="/gerente/clientes/novo" element={<PrivateRoute role="gerente"><GerenteCreateClient /></PrivateRoute>} />
          <Route path="/gerente/aplicacoes" element={<PrivateRoute role="gerente"><GerenteInvestments /></PrivateRoute>} />
          <Route path="/cliente" element={<PrivateRoute role="cliente"><ClienteDashboard /></PrivateRoute>} />
          <Route path="/cliente/extrato" element={<PrivateRoute role="cliente"><ClienteStatement /></PrivateRoute>} />
          <Route path="/cliente/pix" element={<PrivateRoute role="cliente"><ClientePix /></PrivateRoute>} />
          <Route path="/cliente/aplicacoes" element={<PrivateRoute role="cliente"><ClienteInvestments /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
```

- [ ] **Step 5: Update main.tsx**

Replace `frontend/src/main.tsx`:

```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

- [ ] **Step 6: Add base CSS**

Replace `frontend/src/index.css`:

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f6fa; color: #2d3436; }
```

- [ ] **Step 7: Commit**

```bash
git add frontend/src/
git commit -m "feat: add React routing, AuthContext, and Axios setup"
```

---

### Task 11: Sidebar component

**Files:**
- Create: `frontend/src/components/Sidebar.tsx`

- [ ] **Step 1: Write Sidebar**

Create `frontend/src/components/Sidebar.tsx`:

```typescript
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const gerenteLinks = [
  { to: '/gerente', label: 'Clientes', end: true },
  { to: '/gerente/clientes/novo', label: 'Cadastrar Cliente' },
  { to: '/gerente/aplicacoes', label: 'Aplicações' },
]

const clienteLinks = [
  { to: '/cliente', label: 'Saldo', end: true },
  { to: '/cliente/extrato', label: 'Extrato' },
  { to: '/cliente/pix', label: 'Pix' },
  { to: '/cliente/aplicacoes', label: 'Aplicações' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const links = user?.role === 'gerente' ? gerenteLinks : clienteLinks

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>BANIF</div>
      <div style={styles.userInfo}>
        <div style={styles.userName}>{user?.nome}</div>
        <div style={styles.userRole}>{user?.role}</div>
      </div>
      <nav style={styles.nav}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            style={({ isActive }) => ({
              ...styles.link,
              ...(isActive ? styles.activeLink : {}),
            })}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <button onClick={handleLogout} style={styles.logout}>Sair</button>
    </aside>
  )
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: { width: 220, minHeight: '100vh', background: '#2d3436', color: '#fff', display: 'flex', flexDirection: 'column', padding: '24px 0' },
  logo: { fontSize: 24, fontWeight: 700, color: '#74b9ff', padding: '0 24px 24px' },
  userInfo: { padding: '0 24px 24px', borderBottom: '1px solid #636e72' },
  userName: { fontWeight: 600, fontSize: 14 },
  userRole: { fontSize: 12, color: '#b2bec3', textTransform: 'capitalize' },
  nav: { flex: 1, padding: '16px 0' },
  link: { display: 'block', padding: '10px 24px', color: '#b2bec3', textDecoration: 'none', fontSize: 14 },
  activeLink: { color: '#fff', background: '#636e72', borderLeft: '3px solid #74b9ff' },
  logout: { margin: '0 24px', padding: '10px', background: 'transparent', border: '1px solid #636e72', color: '#b2bec3', borderRadius: 6, cursor: 'pointer', fontSize: 14 },
}
```

- [ ] **Step 2: Create TransactionRow component**

Create `frontend/src/components/TransactionRow.tsx`:

```typescript
interface Transaction {
  id: number
  tipo: string
  valor: number
  descricao: string
  sinal: '+' | '-'
  createdAt: string
}

export default function TransactionRow({ tx }: { tx: Transaction }) {
  const isPositive = tx.sinal === '+'
  return (
    <div style={styles.row}>
      <div>
        <div style={styles.descricao}>{tx.descricao}</div>
        <div style={styles.tipo}>{tx.tipo.replace('_', ' ')}</div>
        <div style={styles.date}>{new Date(tx.createdAt).toLocaleDateString('pt-BR')}</div>
      </div>
      <div style={{ ...styles.valor, color: isPositive ? '#00b894' : '#d63031' }}>
        {isPositive ? '+' : '-'} R$ {Number(tx.valor).toFixed(2)}
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #dfe6e9' },
  descricao: { fontWeight: 500, fontSize: 14 },
  tipo: { fontSize: 12, color: '#636e72', textTransform: 'capitalize' },
  date: { fontSize: 12, color: '#b2bec3' },
  valor: { fontWeight: 600, fontSize: 16 },
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/components/
git commit -m "feat: add Sidebar and TransactionRow components"
```

---

## PHASE 8 — Frontend Auth Page

### Task 12: Login page

**Files:**
- Create: `frontend/src/pages/Login.tsx`

- [ ] **Step 1: Write Login page**

Create `frontend/src/pages/Login.tsx`:

```typescript
import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      const user = JSON.parse(localStorage.getItem('banif_user')!)
      navigate(user.role === 'gerente' ? '/gerente' : '/cliente')
    } catch {
      setError('E-mail ou senha inválidos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>BANIF</h1>
        <p style={styles.subtitle}>Aplicativo Bancário</p>
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
              placeholder="seu@email.com"
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={styles.input}
              placeholder="••••••••"
            />
          </div>
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f6fa' },
  card: { background: '#fff', borderRadius: 12, padding: 40, width: 380, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  title: { fontSize: 32, fontWeight: 700, color: '#2d3436', textAlign: 'center' },
  subtitle: { textAlign: 'center', color: '#636e72', marginBottom: 32, fontSize: 14 },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: '#2d3436' },
  input: { width: '100%', padding: '10px 12px', border: '1px solid #dfe6e9', borderRadius: 6, fontSize: 14, outline: 'none' },
  error: { color: '#d63031', fontSize: 13, marginBottom: 12 },
  button: { width: '100%', padding: '12px', background: '#74b9ff', border: 'none', borderRadius: 6, color: '#fff', fontWeight: 600, fontSize: 15, cursor: 'pointer' },
}
```

- [ ] **Step 2: Test login in browser**

```bash
cd frontend
npm run dev
```

Open http://localhost:5173/login. Login with `gerente@banif.com` / `password123`.
Expected: redirected to `/gerente`.

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/Login.tsx
git commit -m "feat: add login page with role-based redirect"
```

---

## PHASE 9 — Frontend Gerente Pages

### Task 13: Gerente Dashboard (client list)

**Files:**
- Create: `frontend/src/pages/gerente/Dashboard.tsx`

- [ ] **Step 1: Write Gerente Dashboard**

Create `frontend/src/pages/gerente/Dashboard.tsx`:

```typescript
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import api from '../../services/api'

interface Client {
  id: number
  nome: string
  email: string
  cpf: string
  address: { cidade: string; estado: string }
  account: { numeroConta: string; numeroAgencia: string; saldo: number } | null
}

export default function GerenteDashboard() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/clients').then(({ data }) => {
      setClients(data)
      setLoading(false)
    })
  }, [])

  return (
    <div style={styles.layout}>
      <Sidebar />
      <main style={styles.main}>
        <div style={styles.header}>
          <h2 style={styles.title}>Clientes</h2>
          <Link to="/gerente/clientes/novo" style={styles.btn}>+ Cadastrar</Link>
        </div>
        {loading ? <p>Carregando...</p> : (
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <span>Nome</span><span>E-mail</span><span>CPF</span><span>Conta</span><span>Saldo</span>
            </div>
            {clients.map((c) => (
              <div key={c.id} style={styles.tableRow}>
                <span>{c.nome}</span>
                <span>{c.email}</span>
                <span>{c.cpf}</span>
                <span>{c.account ? `${c.account.numeroAgencia} / ${c.account.numeroConta}` : '—'}</span>
                <span style={{ color: '#00b894', fontWeight: 600 }}>
                  {c.account ? `R$ ${Number(c.account.saldo).toFixed(2)}` : '—'}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  layout: { display: 'flex' },
  main: { flex: 1, padding: 32 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 22, fontWeight: 700 },
  btn: { padding: '8px 16px', background: '#74b9ff', color: '#fff', borderRadius: 6, textDecoration: 'none', fontSize: 14, fontWeight: 600 },
  table: { background: '#fff', borderRadius: 8, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  tableHeader: { display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 2fr 1.5fr', padding: '12px 20px', fontWeight: 600, fontSize: 13, color: '#636e72', borderBottom: '1px solid #dfe6e9' },
  tableRow: { display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 2fr 1.5fr', padding: '14px 20px', fontSize: 14, borderBottom: '1px solid #f5f6fa', alignItems: 'center' },
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/gerente/Dashboard.tsx
git commit -m "feat: add gerente dashboard with client list"
```

---

### Task 14: Gerente CreateClient form

**Files:**
- Create: `frontend/src/pages/gerente/CreateClient.tsx`

- [ ] **Step 1: Write CreateClient page**

Create `frontend/src/pages/gerente/CreateClient.tsx`:

```typescript
import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import api from '../../services/api'

export default function CreateClient() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    nome: '', email: '', password: '', cpf: '',
    cidade: '', estado: '', rua: '', numero: '',
    numero_conta: '', numero_agencia: '0001', saldo_inicial: '0',
  })

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/clients', { ...form, saldo_inicial: Number(form.saldo_inicial) })
      navigate('/gerente')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao cadastrar cliente')
    } finally {
      setLoading(false)
    }
  }

  const field = (label: string, name: string, type = 'text') => (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <input type={type} value={(form as any)[name]} onChange={set(name)} required style={styles.input} />
    </div>
  )

  return (
    <div style={styles.layout}>
      <Sidebar />
      <main style={styles.main}>
        <h2 style={styles.title}>Cadastrar Cliente</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <h3 style={styles.section}>Dados Pessoais</h3>
          {field('Nome completo', 'nome')}
          {field('E-mail', 'email', 'email')}
          {field('Senha', 'password', 'password')}
          {field('CPF (somente números)', 'cpf')}
          <h3 style={styles.section}>Endereço</h3>
          {field('Cidade', 'cidade')}
          {field('Estado (UF)', 'estado')}
          {field('Rua', 'rua')}
          {field('Número', 'numero')}
          <h3 style={styles.section}>Conta Corrente</h3>
          {field('Número da conta', 'numero_conta')}
          {field('Número da agência', 'numero_agencia')}
          {field('Saldo inicial (R$)', 'saldo_inicial', 'number')}
          {error && <p style={styles.error}>{error}</p>}
          <div style={styles.actions}>
            <button type="button" onClick={() => navigate('/gerente')} style={styles.btnSecondary}>Cancelar</button>
            <button type="submit" disabled={loading} style={styles.btnPrimary}>
              {loading ? 'Salvando...' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  layout: { display: 'flex' },
  main: { flex: 1, padding: 32, maxWidth: 600 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 24 },
  form: { background: '#fff', borderRadius: 8, padding: 28, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  section: { fontSize: 14, fontWeight: 700, color: '#636e72', textTransform: 'uppercase', letterSpacing: 1, margin: '20px 0 12px', borderBottom: '1px solid #dfe6e9', paddingBottom: 6 },
  field: { marginBottom: 14 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #dfe6e9', borderRadius: 6, fontSize: 14 },
  error: { color: '#d63031', fontSize: 13, margin: '8px 0' },
  actions: { display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 },
  btnPrimary: { padding: '10px 24px', background: '#74b9ff', border: 'none', borderRadius: 6, color: '#fff', fontWeight: 600, cursor: 'pointer' },
  btnSecondary: { padding: '10px 24px', background: 'transparent', border: '1px solid #dfe6e9', borderRadius: 6, cursor: 'pointer' },
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/gerente/CreateClient.tsx
git commit -m "feat: add create client form for gerente"
```

---

### Task 15: Gerente Investments page

**Files:**
- Create: `frontend/src/pages/gerente/Investments.tsx`

- [ ] **Step 1: Write Gerente Investments page**

Create `frontend/src/pages/gerente/Investments.tsx`:

```typescript
import { useEffect, useState, FormEvent } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../services/api'

interface Client {
  id: number
  nome: string
  account: { id: number; numeroConta: string; saldo: number } | null
}

export default function GerenteInvestments() {
  const [clients, setClients] = useState<Client[]>([])
  const [form, setForm] = useState({ account_id: '', tipo: 'titulos', valor: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/clients').then(({ data }) => setClients(data))
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)
    try {
      await api.post('/investments', {
        tipo: form.tipo,
        valor: Number(form.valor),
        account_id: Number(form.account_id),
      })
      setMessage('Aplicação realizada com sucesso!')
      setForm((prev) => ({ ...prev, valor: '' }))
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao realizar aplicação')
    } finally {
      setLoading(false)
    }
  }

  const selectedClient = clients.find((c) => c.account?.id === Number(form.account_id))

  return (
    <div style={styles.layout}>
      <Sidebar />
      <main style={styles.main}>
        <h2 style={styles.title}>Aplicações Financeiras</h2>
        <div style={styles.card}>
          <h3 style={styles.subtitle}>Realizar Aplicação</h3>
          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Cliente</label>
              <select
                value={form.account_id}
                onChange={(e) => setForm((p) => ({ ...p, account_id: e.target.value }))}
                required
                style={styles.input}
              >
                <option value="">Selecione um cliente...</option>
                {clients.filter((c) => c.account).map((c) => (
                  <option key={c.id} value={c.account!.id}>
                    {c.nome} — Conta {c.account!.numeroConta} (Saldo: R$ {Number(c.account!.saldo).toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Tipo</label>
              <select
                value={form.tipo}
                onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value }))}
                style={styles.input}
              >
                <option value="titulos">Títulos do Governo</option>
                <option value="acoes">Ações</option>
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Valor (R$)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.valor}
                onChange={(e) => setForm((p) => ({ ...p, valor: e.target.value }))}
                required
                style={styles.input}
              />
            </div>
            {message && <p style={{ color: '#00b894', marginBottom: 12 }}>{message}</p>}
            {error && <p style={{ color: '#d63031', marginBottom: 12 }}>{error}</p>}
            <button type="submit" disabled={loading} style={styles.btn}>
              {loading ? 'Aplicando...' : 'Aplicar'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  layout: { display: 'flex' },
  main: { flex: 1, padding: 32, maxWidth: 560 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 24 },
  card: { background: '#fff', borderRadius: 8, padding: 28, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  subtitle: { fontSize: 16, fontWeight: 700, marginBottom: 20 },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #dfe6e9', borderRadius: 6, fontSize: 14 },
  btn: { padding: '10px 24px', background: '#74b9ff', border: 'none', borderRadius: 6, color: '#fff', fontWeight: 600, cursor: 'pointer' },
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/gerente/Investments.tsx
git commit -m "feat: add gerente investments page (titulos/acoes)"
```

---

## PHASE 10 — Frontend Cliente Pages

### Task 16: Cliente Dashboard (balance)

**Files:**
- Create: `frontend/src/pages/cliente/Dashboard.tsx`

- [ ] **Step 1: Write Cliente Dashboard**

Create `frontend/src/pages/cliente/Dashboard.tsx`:

```typescript
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import api from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'

interface Balance {
  numeroConta: string
  numeroAgencia: string
  saldo: number
}

export default function ClienteDashboard() {
  const { user } = useAuth()
  const [balance, setBalance] = useState<Balance | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/accounts/balance').then(({ data }) => {
      setBalance(data)
      setLoading(false)
    })
  }, [])

  return (
    <div style={styles.layout}>
      <Sidebar />
      <main style={styles.main}>
        <h2 style={styles.welcome}>Olá, {user?.nome?.split(' ')[0]}</h2>
        {loading ? <p>Carregando...</p> : balance && (
          <>
            <div style={styles.balanceCard}>
              <div style={styles.balanceLabel}>Saldo disponível</div>
              <div style={styles.balanceValue}>R$ {Number(balance.saldo).toFixed(2)}</div>
              <div style={styles.accountInfo}>
                Ag. {balance.numeroAgencia} &nbsp;·&nbsp; Conta {balance.numeroConta}
              </div>
            </div>
            <div style={styles.quickActions}>
              <Link to="/cliente/pix" style={styles.actionCard}>
                <div style={styles.actionIcon}>↗</div>
                <div>Pix</div>
              </Link>
              <Link to="/cliente/extrato" style={styles.actionCard}>
                <div style={styles.actionIcon}>📄</div>
                <div>Extrato</div>
              </Link>
              <Link to="/cliente/aplicacoes" style={styles.actionCard}>
                <div style={styles.actionIcon}>📈</div>
                <div>Aplicações</div>
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  layout: { display: 'flex' },
  main: { flex: 1, padding: 32 },
  welcome: { fontSize: 22, fontWeight: 700, marginBottom: 24 },
  balanceCard: { background: '#2d3436', color: '#fff', borderRadius: 12, padding: 28, marginBottom: 24, maxWidth: 400 },
  balanceLabel: { fontSize: 13, color: '#b2bec3', marginBottom: 8 },
  balanceValue: { fontSize: 36, fontWeight: 700, color: '#55efc4', marginBottom: 8 },
  accountInfo: { fontSize: 13, color: '#b2bec3' },
  quickActions: { display: 'flex', gap: 16 },
  actionCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '20px 28px', background: '#fff', borderRadius: 8, textDecoration: 'none', color: '#2d3436', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', fontSize: 14, fontWeight: 600 },
  actionIcon: { fontSize: 24 },
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/cliente/Dashboard.tsx
git commit -m "feat: add cliente dashboard with balance display"
```

---

### Task 17: Cliente Statement page

**Files:**
- Create: `frontend/src/pages/cliente/Statement.tsx`

- [ ] **Step 1: Write Statement page**

Create `frontend/src/pages/cliente/Statement.tsx`:

```typescript
import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import TransactionRow from '../../components/TransactionRow'
import api from '../../services/api'

export default function ClienteStatement() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/accounts/statement').then(({ data }) => {
      setTransactions(data)
      setLoading(false)
    })
  }, [])

  return (
    <div style={styles.layout}>
      <Sidebar />
      <main style={styles.main}>
        <h2 style={styles.title}>Extrato</h2>
        <div style={styles.card}>
          {loading ? (
            <p>Carregando...</p>
          ) : transactions.length === 0 ? (
            <p style={{ color: '#636e72' }}>Nenhuma movimentação encontrada.</p>
          ) : (
            transactions.map((tx) => <TransactionRow key={tx.id} tx={tx} />)
          )}
        </div>
      </main>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  layout: { display: 'flex' },
  main: { flex: 1, padding: 32, maxWidth: 680 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 24 },
  card: { background: '#fff', borderRadius: 8, padding: '8px 20px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/cliente/Statement.tsx
git commit -m "feat: add cliente statement page with transaction list"
```

---

### Task 18: Cliente Pix page

**Files:**
- Create: `frontend/src/pages/cliente/Pix.tsx`

- [ ] **Step 1: Write Pix page**

Create `frontend/src/pages/cliente/Pix.tsx`:

```typescript
import { useState, FormEvent } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../services/api'

export default function ClientePix() {
  const [numeroConta, setNumeroConta] = useState('')
  const [valor, setValor] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)
    try {
      await api.post('/transactions/pix', {
        numero_conta_destino: numeroConta,
        valor: Number(valor),
      })
      setMessage('Pix realizado com sucesso!')
      setNumeroConta('')
      setValor('')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao realizar Pix')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.layout}>
      <Sidebar />
      <main style={styles.main}>
        <h2 style={styles.title}>Pix</h2>
        <div style={styles.card}>
          <form onSubmit={handleSubmit}>
            <div style={styles.field}>
              <label style={styles.label}>Número da conta destino</label>
              <input
                type="text"
                value={numeroConta}
                onChange={(e) => setNumeroConta(e.target.value)}
                required
                placeholder="ex: 98765-4"
                style={styles.input}
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Valor (R$)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                required
                style={styles.input}
              />
            </div>
            {message && <p style={{ color: '#00b894', marginBottom: 12 }}>{message}</p>}
            {error && <p style={{ color: '#d63031', marginBottom: 12 }}>{error}</p>}
            <button type="submit" disabled={loading} style={styles.btn}>
              {loading ? 'Enviando...' : 'Enviar Pix'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  layout: { display: 'flex' },
  main: { flex: 1, padding: 32, maxWidth: 480 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 24 },
  card: { background: '#fff', borderRadius: 8, padding: 28, boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #dfe6e9', borderRadius: 6, fontSize: 14 },
  btn: { padding: '10px 24px', background: '#74b9ff', border: 'none', borderRadius: 6, color: '#fff', fontWeight: 600, cursor: 'pointer' },
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/cliente/Pix.tsx
git commit -m "feat: add cliente pix transfer page"
```

---

### Task 19: Cliente Investments page

**Files:**
- Create: `frontend/src/pages/cliente/Investments.tsx`

- [ ] **Step 1: Write Cliente Investments page**

Create `frontend/src/pages/cliente/Investments.tsx`:

```typescript
import { useEffect, useState, FormEvent } from 'react'
import Sidebar from '../../components/Sidebar'
import api from '../../services/api'

interface Investment {
  id: number
  tipo: string
  valor: number
  status: 'ativo' | 'resgatado'
  createdAt: string
  resgatadoAt: string | null
}

export default function ClienteInvestments() {
  const [investments, setInvestments] = useState<Investment[]>([])
  const [valor, setValor] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const load = () =>
    api.get('/investments').then(({ data }) => setInvestments(data))

  useEffect(() => { load() }, [])

  const handleApply = async (e: FormEvent) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)
    try {
      await api.post('/investments', { tipo: 'poupanca', valor: Number(valor) })
      setMessage('Poupança aplicada com sucesso!')
      setValor('')
      load()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao aplicar')
    } finally {
      setLoading(false)
    }
  }

  const handleRedeem = async (id: number) => {
    setMessage('')
    setError('')
    try {
      await api.delete(`/investments/${id}`)
      setMessage('Resgate realizado com sucesso!')
      load()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao resgatar')
    }
  }

  const active = investments.filter((i) => i.status === 'ativo')
  const redeemed = investments.filter((i) => i.status === 'resgatado')

  return (
    <div style={styles.layout}>
      <Sidebar />
      <main style={styles.main}>
        <h2 style={styles.title}>Aplicações</h2>
        <div style={styles.card}>
          <h3 style={styles.subtitle}>Aplicar em Poupança</h3>
          <form onSubmit={handleApply} style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={styles.label}>Valor (R$)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                required
                style={styles.input}
              />
            </div>
            <button type="submit" disabled={loading} style={styles.btn}>
              {loading ? 'Aplicando...' : 'Aplicar'}
            </button>
          </form>
          {message && <p style={{ color: '#00b894', marginTop: 10 }}>{message}</p>}
          {error && <p style={{ color: '#d63031', marginTop: 10 }}>{error}</p>}
        </div>

        {active.length > 0 && (
          <div style={styles.card}>
            <h3 style={styles.subtitle}>Aplicações Ativas</h3>
            {active.map((inv) => (
              <div key={inv.id} style={styles.invRow}>
                <div>
                  <div style={styles.invTipo}>{inv.tipo}</div>
                  <div style={styles.invDate}>{new Date(inv.createdAt).toLocaleDateString('pt-BR')}</div>
                </div>
                <div style={styles.invRight}>
                  <span style={{ color: '#00b894', fontWeight: 600 }}>R$ {Number(inv.valor).toFixed(2)}</span>
                  <button onClick={() => handleRedeem(inv.id)} style={styles.redeemBtn}>Resgatar</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {redeemed.length > 0 && (
          <div style={styles.card}>
            <h3 style={styles.subtitle}>Histórico de Resgates</h3>
            {redeemed.map((inv) => (
              <div key={inv.id} style={styles.invRow}>
                <div>
                  <div style={styles.invTipo}>{inv.tipo}</div>
                  <div style={styles.invDate}>Resgatado em {inv.resgatadoAt ? new Date(inv.resgatadoAt).toLocaleDateString('pt-BR') : '—'}</div>
                </div>
                <span style={{ color: '#636e72', fontWeight: 600 }}>R$ {Number(inv.valor).toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  layout: { display: 'flex' },
  main: { flex: 1, padding: 32, maxWidth: 600 },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 24 },
  card: { background: '#fff', borderRadius: 8, padding: 24, boxShadow: '0 1px 8px rgba(0,0,0,0.06)', marginBottom: 20 },
  subtitle: { fontSize: 16, fontWeight: 700, marginBottom: 16 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #dfe6e9', borderRadius: 6, fontSize: 14 },
  btn: { padding: '10px 20px', background: '#74b9ff', border: 'none', borderRadius: 6, color: '#fff', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' },
  invRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f5f6fa' },
  invTipo: { fontWeight: 600, fontSize: 14, textTransform: 'capitalize' },
  invDate: { fontSize: 12, color: '#636e72' },
  invRight: { display: 'flex', alignItems: 'center', gap: 12 },
  redeemBtn: { padding: '6px 12px', background: 'transparent', border: '1px solid #74b9ff', borderRadius: 6, color: '#74b9ff', cursor: 'pointer', fontSize: 12, fontWeight: 600 },
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/cliente/Investments.tsx
git commit -m "feat: add cliente investments page with poupança apply and redeem"
```

---

## PHASE 11 — Final Verification

### Task 20: End-to-end smoke test

- [ ] **Step 1: Reset and reseed database**

```bash
cd backend
node ace migration:rollback --batch=0
node ace migration:run
node ace db:seed
```

- [ ] **Step 2: Start backend**

```bash
cd backend
node ace serve --hmr
```

- [ ] **Step 3: Start frontend**

```bash
cd frontend
npm run dev
```

- [ ] **Step 4: Test gerente flow**

1. Open http://localhost:5173/login
2. Login as `gerente@banif.com` / `password123` → redirected to `/gerente`
3. See client list with João and Maria
4. Click "Cadastrar" → fill form → submit → back to client list, new client visible
5. Go to Aplicações → select client → apply Títulos R$ 500 → success message
6. Logout

- [ ] **Step 5: Test cliente flow**

1. Login as `joao@banif.com` / `password123` → redirected to `/cliente`
2. See balance R$ 5000
3. Go to Extrato → see deposito + saque transactions
4. Go to Pix → send R$ 100 to `98765-4` → success
5. Go back to Saldo → balance updated to R$ 4900
6. Go to Aplicações → apply R$ 500 poupança → appears in active list
7. Redeem poupança → moves to history, balance restored

- [ ] **Step 6: Run all backend tests**

```bash
cd backend
node ace test
```

Expected: all tests pass.

- [ ] **Step 7: Final commit**

```bash
cd d:/Projects/web-avaliacao
git add .
git commit -m "feat: complete BANIF banking application"
```
