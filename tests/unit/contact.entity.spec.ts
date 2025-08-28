import { describe, it, expect } from "vitest";
import { Contact } from "../../src/domain/entities/Contact";

const base = {
  name: "Ana",
  address: "Rua X, 123",
  city: "Vitória",
  email: "ana@example.com",
  phones: [{ number: "(27) 99999-0001", primary: true }],
};

describe("Contact (Domain)", () => {
  it("deve criar um contato válido", () => {
    const c = new Contact({ ...base });
    expect(c.name).toBe("Ana");
    expect(c.phones.length).toBe(1);
  });

  it("deve forçar um telefone primário quando ausente", () => {
    const c = new Contact({
      ...base,
      phones: [{ number: "(27) 3333-2222" }, { number: "(27) 99999-0001" }],
    });
    expect(c.phones.some(p => p.primary)).toBe(true);
  });

  it("não deve permitir telefones duplicados (normalizados)", () => {
    expect(() => new Contact({
      ...base,
      phones: [{ number: "(27) 99999-0001" }, { number: "27 99999 0001" }],
    })).toThrow(/Telefones duplicados/);
  });

  it("deve validar email", () => {
    expect(() => new Contact({ ...base, email: "invalido" as any })).toThrow(/Email inválido/);
  });

  it("deve atualizar respeitando regras", () => {
    const c = new Contact({ ...base });
    c.update({ name: "Ana C.", email: "ana.c@example.com" });
    expect(c.name).toBe("Ana C.");
    expect(c.email).toBe("ana.c@example.com");
    expect(() => c.update({ phones: [] as any })).toThrow(/Pelo menos um telefone/);
  });
});
