import { IContactRepository } from "../../domain/repositories/IContactRepository";
import { Contact } from "../../domain/entities/Contact";
import { AppError } from "../../shared/errors/AppError";

export class UpdateContactUseCase {
  constructor(private readonly repo: IContactRepository) {}
  async execute(input: { id: string } & Partial<ConstructorParameters<typeof Contact>[0]>) {
    const existing = await this.repo.findById(input.id);
    if (!existing) throw new AppError("Contato não encontrado.", 404, "NOT_FOUND");

    if (input.email && input.email !== existing.email) {
      const clash = await this.repo.findByEmail(input.email);
      if (clash && clash.id !== existing.id) throw new AppError("Email já cadastrado.", 409, "EMAIL_ALREADY_EXISTS");
    }

    const entity = new Contact({
      id: existing.id,
      name: existing.name,
      address: existing.address,
      city: existing.city,
      email: existing.email,
      phones: existing.phones,
      createdAt: existing.createdAt,
      updatedAt: existing.updatedAt,
    });

    entity.update({
      name: input.name, address: input.address, city: input.city,
      email: input.email, phones: input.phones,
    });

    return this.repo.update(entity);
  }
}
