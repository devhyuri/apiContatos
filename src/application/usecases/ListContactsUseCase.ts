import { IContactRepository, ListParams } from "../../domain/repositories/IContactRepository.js";

export class ListContactsUseCase {
  constructor(private readonly repo: IContactRepository) {}
  async execute(params: ListParams) {
    return this.repo.list(params);
  }
}