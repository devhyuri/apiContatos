import { IContactRepository } from "../../domain/repositories/IContactRepository.js";

export class DeleteContactUseCase {
  constructor(private readonly repo: IContactRepository) {}
  async execute(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) return; 
    await this.repo.delete(id);
  }
}
