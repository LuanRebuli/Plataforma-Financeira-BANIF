import CheckingAccountRepository from '#repositories/checking_account_repository'
import TransactionRepository from '#repositories/transaction_repository'

export default class AccountService {
  constructor(
    private readonly checkingAccountRepository: CheckingAccountRepository = new CheckingAccountRepository(),
    private readonly transactionRepository: TransactionRepository = new TransactionRepository()
  ) {}

  async getBalanceByUserId(userId: number) {
    return this.checkingAccountRepository.findByUserId(userId)
  }

  async getStatementByUserId(userId: number) {
    const account = await this.checkingAccountRepository.findByUserId(userId)
    if (!account) {
      return null
    }

    const transactions = await this.transactionRepository.listByAccountId(account.id)

    return {
      account,
      transactions,
    }
  }
}
