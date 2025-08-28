import { IContactRepository, ListParams, ListResult } from "../../domain/repositories/IContactRepository";
import { Contact } from "../../domain/entities/Contact";
import { AppDataSource, initDb } from "../db/typeorm/data-source";
import { ContactORM } from "../db/typeorm/entities/ContactORM";
import { PhoneNumberORM } from "../db/typeorm/entities/PhoneNumberORM";
import { AppError } from "../../shared/errors/AppError";

function toDomain(row: ContactORM): Contact {
  return new Contact({
    id: row.id,
    name: row.name,
    address: row.address,
    city: row.city,
    email: row.email,
    phones: row.phones.map(p => ({ number: p.number, label: p.label ?? undefined, primary: p.primary })),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

export class ContactRepository implements IContactRepository {
  private async getRepo() {
    await initDb();
    return AppDataSource.getRepository(ContactORM);
  }

  async create(contact: Contact): Promise<Contact> {
    const repo = await this.getRepo();
    const saved = await repo.save({
      name: contact.name,
      address: contact.address,
      city: contact.city,
      email: contact.email,
      phones: contact.phones.map(p => Object.assign(new PhoneNumberORM(), {
        number: p.number, label: p.label ?? null, primary: !!p.primary,
      })),
    });
    return toDomain(saved);
  }

  async update(contact: Contact): Promise<Contact> {
    const repo = await this.getRepo();
    const existing = await repo.findOne({ where: { id: contact.id! }, withDeleted: false });
    if (!existing) throw new AppError("Contato não encontrado.", 404, "NOT_FOUND");

    existing.name = contact.name;
    existing.address = contact.address;
    existing.city = contact.city;
    existing.email = contact.email;

    await AppDataSource.getRepository(PhoneNumberORM).delete({ contact: { id: existing.id } as any });
    existing.phones = contact.phones.map(p => Object.assign(new PhoneNumberORM(), {
      number: p.number, label: p.label ?? null, primary: !!p.primary,
    }));

    const saved = await repo.save(existing);
    return toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    const repo = await this.getRepo();
    await repo.softDelete(id); 
  }

  async findById(id: string): Promise<Contact | null> {
    const repo = await this.getRepo();
    const row = await repo.findOne({ where: { id }, withDeleted: false });
    return row ? toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<Contact | null> {
    const repo = await this.getRepo();
    const row = await repo.findOne({ where: { email }, withDeleted: false });
    return row ? toDomain(row) : null;
  }

  async list({ page = 1, perPage = 10, q, name, address, email, phone }: ListParams): Promise<ListResult> {
    const repo = await this.getRepo();
    const qb = repo
      .createQueryBuilder("c")
      .leftJoinAndSelect("c.phones", "p")
      .where("c.deletedAt IS NULL")              
      .distinct(true)
      .orderBy("c.createdAt", "DESC")
      .skip((page - 1) * perPage)
      .take(perPage);

    if (q) qb.andWhere("(c.name LIKE :q OR c.address LIKE :q OR c.city LIKE :q OR c.email LIKE :q OR p.number LIKE :q)", { q: `%${q}%` });
    if (name) qb.andWhere("c.name LIKE :name", { name: `%${name}%` });
    if (address) qb.andWhere("c.address LIKE :address", { address: `%${address}%` });
    if (email) qb.andWhere("c.email LIKE :email", { email: `%${email}%` });
    if (phone) qb.andWhere("p.number LIKE :phone", { phone: `%${phone}%` });

    const [rows, total] = await qb.getManyAndCount();
    return { data: rows.map(toDomain), total, page, perPage };
  }
}
