import { z } from "zod";
const normalize = (s: string) => s.replace(/\D/g, "");

export const PhoneSchema = z.object({
  number: z.string().min(8).max(40),
  label: z.string().max(40).optional(),
  primary: z.boolean().optional(),
});

const PhonesArray = z.array(PhoneSchema).min(1).superRefine((phones, ctx) => {
  const set = new Set(phones.map(p => normalize(p.number)));
  if (set.size !== phones.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Telefones duplicados não são permitidos" });
  }
});

export const CreateContactSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    address: z.string().min(2),
    city: z.string().min(2), // NOVO
    email: z.string().email(),
    phones: PhonesArray,
  }),
});

export const UpdateContactSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    address: z.string().min(2).optional(),
    city: z.string().min(2).optional(), // NOVO
    email: z.string().email().optional(),
    phones: PhonesArray.optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const IdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const ListQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),
    perPage: z.coerce.number().int().min(1).max(100).optional(),
    q: z.string().optional(),
    name: z.string().optional(),
    address: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
  }),
});
