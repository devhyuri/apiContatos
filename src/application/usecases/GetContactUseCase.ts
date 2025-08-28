import { IContactRepository } from "../../domain/repositories/IContactRepository";
import { AppError } from "../../shared/errors/AppError";

export class GetContactUseCase {
  constructor(private readonly repo: IContactRepository) {}
  async execute(id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new AppError("Contato não encontrado.", 404, "NOT_FOUND");
    return item;
  }
}