import { z } from "zod";

export const PhoneSchema = z.object({
  number: z.string().min(8).max(40),
  label: z.string().max(40).optional(),
  primary: z.boolean().optional(),
});

export const CreateContactSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    address: z.string().min(2),
    email: z.string().email(),
    phones: z.array(PhoneSchema).min(1),
  }),
});

export const UpdateContactSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    address: z.string().min(2).optional(),
    email: z.string().email().optional(),
    phones: z.array(PhoneSchema).min(1).optional(),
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
    search: z.string().optional(),
  }),
});
