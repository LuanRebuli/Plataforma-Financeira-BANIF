import UserRepository from '#repositories/user_repository'

export default class ClientService {
  constructor(private readonly userRepository: UserRepository = new UserRepository()) {}

  async listClients() {
    return this.userRepository.listClients()
  }
}
