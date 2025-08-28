import { Router, type RequestHandler } from "express";
import { validate } from "../../shared/http/validate";
import {
  CreateContactSchema,
  IdParamSchema,
  ListQuerySchema,
  UpdateContactSchema,
} from "../dtos/ContactDTO";

import { ContactRepository } from "../../infra/repositories/ContactRepository";
import { CreateContactUseCase } from "../../application/usecases/CreateContactUseCase";
import { ListContactsUseCase } from "../../application/usecases/ListContactsUseCase";
import { GetContactUseCase } from "../../application/usecases/GetContactUseCase";
import { UpdateContactUseCase } from "../../application/usecases/UpdateContactUseCase";
import { DeleteContactUseCase } from "../../application/usecases/DeleteContactUseCase";
import { WeatherService } from "../../infra/services/WeatherService";

const router = Router();

const repo = new ContactRepository();
const createUC = new CreateContactUseCase(repo);
const listUC = new ListContactsUseCase(repo);
const getUC = new GetContactUseCase(repo);
const updateUC = new UpdateContactUseCase(repo);
const deleteUC = new DeleteContactUseCase(repo);
const weather = new WeatherService(process.env.HG_WEATHER_KEY);

const present = (c: any) => ({
  id: c.id,
  name: c.name,
  address: c.address,
  city: c.city,
  email: c.email,
  phones: c.phones,
  createdAt: c.createdAt,
  updatedAt: c.updatedAt,
});

// POST /contacts
const create: RequestHandler = async (req, res, next) => {
  try {
    const result = await createUC.execute(req.body);
    res.status(201).json(present(result));
  } catch (e) {
    next(e);
  }
};

// GET /contacts
const list: RequestHandler = async (req, res, next) => {
  try {
    const result = await listUC.execute(req.query as any);
    res.json({
      ...result,
      data: result.data.map(present),
    });
  } catch (e) {
    next(e);
  }
};

// GET /contacts/:id  (anexa clima; tolerante a falhas)
const get: RequestHandler = async (req, res, next) => {
  try {
    const contact = await getUC.execute(req.params.id);
    const climate = await weather.byCity(contact.city); // { status: "ok" | "error", ... }
    res.json({ ...present(contact), climate });
  } catch (e) {
    next(e);
  }
};

// PUT /contacts/:id
const update: RequestHandler = async (req, res, next) => {
  try {
    const result = await updateUC.execute({ id: req.params.id, ...req.body });
    res.json(present(result));
  } catch (e) {
    next(e);
  }
};

// DELETE /contacts/:id  (soft delete)
const remove: RequestHandler = async (req, res, next) => {
  try {
    await deleteUC.execute(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
};

router.get("/", validate(ListQuerySchema), list);
router.post("/", validate(CreateContactSchema), create);
router.get("/:id", validate(IdParamSchema), get);
router.put("/:id", validate(UpdateContactSchema), update);
router.delete("/:id", validate(IdParamSchema), remove);

export default router;
