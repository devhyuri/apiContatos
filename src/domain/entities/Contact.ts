export interface ContactProps {
  id?: string;
  name: string;
  address: string;
  city: string; 
  email: string;
  phones: { number: string; label?: string; primary?: boolean }[];
  createdAt?: Date;
  updatedAt?: Date;
}

function normalizePhone(n: string) {
  return n.replace(/\D/g, "");
}

function assertPhones(phones: ContactProps["phones"]) {
  if (!phones || phones.length < 1) throw new Error("Pelo menos um telefone é obrigatório");
  const norm = phones.map(p => normalizePhone(p.number));
  const set = new Set(norm);
  if (set.size !== norm.length) throw new Error("Telefones duplicados não são permitidos");
  const primaries = phones.filter(p => p.primary);
  if (primaries.length === 0) phones[0].primary = true;
  if (primaries.length > 1) throw new Error("Apenas um telefone pode ser 'primary'");
}

export class Contact {
  private props: ContactProps;

  constructor(props: ContactProps) {
    if (!props.name?.trim()) throw new Error("Nome é obrigatório");
    if (!props.address?.trim()) throw new Error("Endereço é obrigatório");
    if (!props.city?.trim()) throw new Error("Cidade é obrigatória");
    if (!/^\S+@\S+\.\S+$/.test(props.email)) throw new Error("Email inválido");
    assertPhones(props.phones);
    this.props = { ...props };
  }

  get id() { return this.props.id; }
  get name() { return this.props.name; }
  get address() { return this.props.address; }
  get city() { return this.props.city; }
  get email() { return this.props.email; }
  get phones() { return this.props.phones; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  update(props: Partial<Omit<ContactProps, "id" | "createdAt">>) {
    if (props.name !== undefined) {
      if (!props.name.trim()) throw new Error("Nome inválido");
      this.props.name = props.name;
    }
    if (props.address !== undefined) {
      if (!props.address.trim()) throw new Error("Endereço inválido");
      this.props.address = props.address;
    }
    if (props.city !== undefined) {
      if (!props.city.trim()) throw new Error("Cidade inválida");
      this.props.city = props.city;
    }
    if (props.email !== undefined) {
      if (!/^\S+@\S+\.\S+$/.test(props.email)) throw new Error("Email inválido");
      this.props.email = props.email;
    }
    if (props.phones !== undefined) {
      assertPhones(props.phones);
      this.props.phones = props.phones;
    }
  }
}
