import { IContactRepository } from "../../domain/repositories/IContactRepository";
import { Contact } from "../../domain/entities/Contact";
import { AppError } from "../../shared/errors/AppError";

export class CreateContactUseCase {
  constructor(private readonly repo: IContactRepository) {}
  async execute(input: ConstructorParameters<typeof Contact>[0]) {
    const exists = await this.repo.findByEmail(input.email);
    if (exists) throw new AppError("Email já cadastrado.", 409, "EMAIL_ALREADY_EXISTS");
    const entity = new Contact(input); 
    return this.repo.create(entity);
  }
}