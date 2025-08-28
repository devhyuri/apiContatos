import { Contact } from "../entities/Contact";

export type ListParams = {
  page?: number;
  perPage?: number;
  q?: string;
  name?: string;
  address?: string;
  email?: string;
  phone?: string;
};

export type ListResult = { data: Contact[]; total: number; page: number; perPage: number };

export interface IContactRepository {
  create(contact: Contact): Promise<Contact>;
  update(contact: Contact): Promise<Contact>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Contact | null>;
  findByEmail(email: string): Promise<Contact | null>;
  list(params: ListParams): Promise<ListResult>;
}
