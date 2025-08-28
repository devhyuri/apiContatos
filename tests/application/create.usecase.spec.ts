import { describe, it, expect } from "vitest";
import { CreateContactUseCase } from "../../src/application/usecases/CreateContactUseCase";
import { Contact } from "../../src/domain/entities/Contact";
import { randomUUID } from "node:crypto"; 
import type { IContactRepository, ListParams, ListResult } from "../../src/domain/repositories/IContactRepository";

class InMemoryRepo implements IContactRepository {
  private items: Contact[] = [];

   async create(contact: Contact): Promise<Contact> {
    const id = randomUUID(); // <<--- USE AQUI
    const created = new Contact({ ...(contact as any), id });
    (created as any).props.id = id;
    this.items.push(new Contact({
      id,
      name: contact.name,
      address: contact.address,
      city: contact.city,
      email: contact.email,
      phones: contact.phones,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    return this.items[this.items.length - 1];
  }
  async update(contact: Contact): Promise<Contact> { throw new Error("not implemented"); }
  async delete(id: string): Promise<void> { this.items = this.items.filter(i => i.id !== id); }
  async findById(id: string): Promise<Contact | null> { return this.items.find(i => i.id === id) ?? null; }
  async findByEmail(email: string): Promise<Contact | null> { return this.items.find(i => i.email === email) ?? null; }
  async list(params: ListParams): Promise<ListResult> {
    return { data: this.items, total: this.items.length, page: 1, perPage: this.items.length };
  }
}

const input = {
  name: "Ana",
  address: "Rua X, 123",
  city: "Vitória",
  email: "ana@example.com",
  phones: [{ number: "(27) 99999-0001", primary: true }],
};

describe("CreateContactUseCase", () => {
  it("cria quando email é novo", async () => {
    const repo = new InMemoryRepo();
    const uc = new CreateContactUseCase(repo);
    const result = await uc.execute(input);
    expect(result.id).toBeTruthy();
    expect(result.email).toBe("ana@example.com");
  });

  it("falha quando email já existe", async () => {
    const repo = new InMemoryRepo();
    const uc = new CreateContactUseCase(repo);
    await uc.execute(input);
    await expect(uc.execute({ ...input })).rejects.toThrow(/Email já cadastrado/i);
  });
});
